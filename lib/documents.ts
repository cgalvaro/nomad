"use client";

/**
 * Nomad document store (mock backend).
 * Files live in IndexedDB in this browser, scoped by owner (the signed-in email). Metadata is cached in memory and
 * broadcast to every hook, and to other tabs through a BroadcastChannel. Nothing ever leaves the device.
 *
 * Lifecycle of an upload: uploaded -> checking (about two to three seconds, simulated) -> verified | needs_attention.
 * The check is deterministic so a demo can show both outcomes:
 *   a photo under 25 KB is "blurry", a PDF under 4 KB is "empty", a file that is not a photo or PDF cannot be read,
 *   and a file whose name contains "expired" is reported as expired.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildChecklist, personas, walletOf } from "./content";
import { DEMO_EMAIL, readSession, useSession } from "./session";
import type { DocDef } from "./autopilot";
import type { Task } from "./types";

/* ------------------------------------------------------------------ types */

export type DocStatus = "uploaded" | "checking" | "verified" | "needs_attention";

export interface DocRecord {
  id: string;
  ownerEmail: string;
  /** The wallet document name (as written in the checklist), a playbook label, or "proof:<taskId>". */
  docType: string;
  fileName: string;
  mime: string;
  size: number;
  uploadedAt: string;
  status: DocStatus;
  /** Why the document needs attention. */
  reason?: string;
  checkedAt?: string;
  /** Small JPEG data URL (images) or a drawn first-page placeholder (PDFs). */
  thumb?: string;
  /** Generated demo file, not something a person uploaded. */
  specimen?: boolean;
  /** Set when a person (an expert) reviewed it by hand. */
  reviewedBy?: string;
  /** False when the file was too large to keep, so there is nothing to open. */
  hasFile?: boolean;
}

export const MAX_BYTES = 20 * 1024 * 1024;
export const ACCEPT = "image/*,application/pdf";

/** The owner of the documents of whoever is signed in. */
export function currentOwner(): string {
  return readSession()?.email ?? "guest";
}

/* ----------------------------------------------------------- persistence */

const DB_NAME = "nomad-documents";
let dbPromise: Promise<IDBDatabase | null> | null = null;
/** Used when IndexedDB is unavailable (private windows). Also keeps blobs of the files this tab handled. */
const memMeta = new Map<string, DocRecord>();
const memBlobs = new Map<string, Blob>();
let dbOk = false;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore("meta", { keyPath: "id" }).createIndex("owner", "ownerEmail");
        d.createObjectStore("blobs");
      };
      r.onsuccess = () => {
        dbOk = true;
        resolve(r.result);
      };
      r.onerror = () => resolve(null);
      r.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function done(t: IDBTransaction): Promise<boolean> {
  return new Promise((res) => {
    t.oncomplete = () => res(true);
    t.onerror = () => res(false);
    t.onabort = () => res(false);
  });
}
const result = <T,>(r: IDBRequest<T>) => new Promise<T | undefined>((res) => {
  r.onsuccess = () => res(r.result);
  r.onerror = () => res(undefined);
});

async function dbPutMeta(rec: DocRecord) {
  memMeta.set(rec.id, rec);
  const db = await openDb();
  if (!db) return;
  try {
    const t = db.transaction("meta", "readwrite");
    t.objectStore("meta").put(rec);
    await done(t);
  } catch {}
}
async function dbPutBlob(id: string, blob: Blob) {
  const db = await openDb();
  if (!db) {
    memBlobs.set(id, blob);
    return;
  }
  try {
    const t = db.transaction("blobs", "readwrite");
    t.objectStore("blobs").put(blob, id);
    if (!(await done(t))) memBlobs.set(id, blob);
  } catch {
    memBlobs.set(id, blob);
  }
}
async function dbGetBlob(id: string): Promise<Blob | null> {
  const m = memBlobs.get(id);
  if (m) return m;
  const db = await openDb();
  if (!db) return null;
  try {
    const v = await result(db.transaction("blobs").objectStore("blobs").get(id));
    return v instanceof Blob ? v : null;
  } catch {
    return null;
  }
}
async function dbDelete(id: string) {
  memMeta.delete(id);
  memBlobs.delete(id);
  const db = await openDb();
  if (!db) return;
  try {
    const t = db.transaction(["meta", "blobs"], "readwrite");
    t.objectStore("meta").delete(id);
    t.objectStore("blobs").delete(id);
    await done(t);
  } catch {}
}
async function dbReadOwner(owner: string): Promise<DocRecord[]> {
  const db = await openDb();
  if (!db) return [...memMeta.values()].filter((r) => r.ownerEmail === owner);
  try {
    const v = await result(db.transaction("meta").objectStore("meta").index("owner").getAll(owner));
    return (v as DocRecord[] | undefined) ?? [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------ live state */

interface OwnerState {
  list: DocRecord[];
  loaded: boolean;
  loading?: Promise<void>;
}
const owners = new Map<string, OwnerState>();
const listeners = new Map<string, Set<() => void>>();
const urls = new Map<string, string>();
const timers = new Map<string, number>();
let channel: BroadcastChannel | null = null;

const own = (owner: string): OwnerState => {
  let o = owners.get(owner);
  if (!o) {
    o = { list: [], loaded: false };
    owners.set(owner, o);
  }
  return o;
};

function emit(owner: string, broadcast = true) {
  listeners.get(owner)?.forEach((f) => f());
  if (broadcast) {
    try {
      channel?.postMessage({ owner });
    } catch {}
  }
}

function setList(owner: string, fn: (l: DocRecord[]) => DocRecord[], broadcast = true) {
  const o = own(owner);
  o.list = fn(o.list);
  emit(owner, broadcast);
}

function patchRecord(owner: string, id: string, patch: Partial<DocRecord>) {
  const cur = own(owner).list.find((r) => r.id === id);
  if (!cur) return;
  const next = { ...cur, ...patch };
  setList(owner, (l) => l.map((r) => (r.id === id ? next : r)));
  void dbPutMeta(next);
}

function ensureChannel() {
  if (channel || typeof BroadcastChannel === "undefined") return;
  try {
    channel = new BroadcastChannel("nomad-documents");
    channel.onmessage = async (e: MessageEvent<{ owner?: string }>) => {
      const owner = e.data?.owner;
      if (!owner || !owners.get(owner)?.loaded) return;
      own(owner).list = await dbReadOwner(owner);
      emit(owner, false);
    };
  } catch {}
}

/** Loads (once) the documents of an owner, seeding the demo traveller on first use. */
export function loadDocuments(owner: string): Promise<void> {
  ensureChannel();
  const o = own(owner);
  if (o.loaded) return Promise.resolve();
  if (!o.loading) {
    o.loading = (async () => {
      o.list = await dbReadOwner(owner);
      o.loaded = true;
      emit(owner, false);
      // A check that was interrupted by a reload finishes now.
      for (const r of o.list) if (r.status === "uploaded" || r.status === "checking") runCheck(owner, r.id, 500);
      // The demo wallet fills in behind the scenes, document by document.
      void maybeSeed(owner);
    })();
  }
  return o.loading;
}

/** Subscribe to the documents of an owner. The callback also fires once loaded. */
export function subscribeDocuments(owner: string, cb: (list: DocRecord[]) => void): () => void {
  const f = () => cb(own(owner).list);
  let set = listeners.get(owner);
  if (!set) listeners.set(owner, (set = new Set()));
  set.add(f);
  let alive = true;
  void loadDocuments(owner).then(() => alive && f());
  return () => {
    alive = false;
    set!.delete(f);
  };
}

/* --------------------------------------------------------------- checks */

function evaluate(r: DocRecord): { ok: true } | { ok: false; reason: string } {
  const isImg = r.mime.startsWith("image/");
  const isPdf = r.mime === "application/pdf" || /\.pdf$/i.test(r.fileName);
  if (!isImg && !isPdf) return { ok: false, reason: "Nomad can only read photos and PDFs. Upload a JPG, PNG or PDF." };
  if (r.hasFile === false) return { ok: false, reason: "The file is larger than 20 MB. Upload a smaller one." };
  if (/expired|caducad/i.test(r.fileName)) {
    const d = new Date();
    d.setMonth(d.getMonth() - 3);
    return { ok: false, reason: `Expired: valid until ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}. Upload a current one.` };
  }
  if (isImg && r.size < 25_000 && !/-specimen./i.test(r.fileName)) return { ok: false, reason: "Photo is blurry, upload a sharper one." };
  if (isPdf && !isImg && r.size < 4_000) return { ok: false, reason: "This PDF looks empty. Upload the full document." };
  return { ok: true };
}

/** Runs the simulated check: uploaded, then checking for a couple of seconds, then the verdict. */
function runCheck(owner: string, id: string, startIn = 700) {
  if (timers.has(id)) return;
  const step = (fn: () => void, ms: number) => {
    timers.set(id, window.setTimeout(fn, ms));
  };
  const find = () => own(owner).list.find((x) => x.id === id);
  step(() => {
    if (!find()) return void timers.delete(id);
    patchRecord(owner, id, { status: "checking" });
    const r = find();
    step(() => {
      timers.delete(id);
      const cur = find();
      if (!cur) return;
      const v = evaluate(cur);
      patchRecord(owner, id, v.ok ? { status: "verified", reason: undefined, checkedAt: new Date().toISOString() } : { status: "needs_attention", reason: v.reason, checkedAt: new Date().toISOString() });
    }, 2100 + ((r?.size ?? 0) % 900));
  }, startIn);
}

/* --------------------------------------------------------------- actions */

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);

async function makeThumb(file: Blob, mime: string): Promise<string | undefined> {
  try {
    if (mime.startsWith("image/")) {
      const bmp = await createImageBitmap(file);
      const w = Math.min(360, bmp.width);
      const h = Math.round((bmp.height * w) / bmp.width);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
      bmp.close?.();
      return c.toDataURL("image/jpeg", 0.72);
    }
  } catch {}
  return pageThumb(mime === "application/pdf" ? "PDF" : "FILE");
}

/** A drawn first page: white sheet with grey lines and a small tag. Used for PDFs and files we cannot decode. */
function pageThumb(tag: string): string | undefined {
  try {
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 320;
    const x = c.getContext("2d")!;
    x.fillStyle = "#eceefb";
    x.fillRect(0, 0, 240, 320);
    x.fillStyle = "#ffffff";
    x.shadowColor = "rgba(19,21,94,.18)";
    x.shadowBlur = 14;
    x.fillRect(28, 22, 184, 276);
    x.shadowBlur = 0;
    x.fillStyle = "#13155e";
    x.fillRect(46, 44, 70, 9);
    x.fillStyle = "#d6d8ee";
    for (let i = 0; i < 11; i++) x.fillRect(46, 72 + i * 17, i % 4 === 3 ? 84 : 148, 6);
    x.fillStyle = "#6a5cff";
    x.fillRect(150, 36, 46, 22);
    x.fillStyle = "#fff";
    x.font = "700 12px Arial, sans-serif";
    x.textAlign = "center";
    x.fillText(tag, 173, 52);
    return c.toDataURL("image/jpeg", 0.8);
  } catch {
    return undefined;
  }
}

interface AddOpts {
  specimen?: boolean;
  status?: DocStatus;
  checkedAt?: string;
}

async function addRecord(owner: string, docType: string, file: Blob, fileName: string, mime: string, opts: AddOpts = {}): Promise<DocRecord> {
  if (!own(owner).loaded) await loadDocuments(owner);
  const tooBig = file.size > MAX_BYTES;
  const thumb = tooBig ? pageThumb("FILE") : await makeThumb(file, mime);
  const rec: DocRecord = {
    id: uid(),
    ownerEmail: owner,
    docType,
    fileName,
    mime,
    size: file.size,
    uploadedAt: new Date().toISOString(),
    status: opts.status ?? "uploaded",
    thumb,
    specimen: opts.specimen,
    hasFile: !tooBig,
    checkedAt: opts.checkedAt,
  };
  // One file per document: a new upload replaces the earlier one.
  const previous = own(owner).list.filter((r) => r.docType === docType);
  if (!tooBig) await dbPutBlob(rec.id, file);
  await dbPutMeta(rec);
  setList(owner, (l) => [...l.filter((r) => r.docType !== docType), rec]);
  for (const p of previous) void forget(p.id);
  if (!opts.status) runCheck(owner, rec.id);
  return rec;
}

function forget(id: string) {
  const t = timers.get(id);
  if (t) window.clearTimeout(t);
  timers.delete(id);
  const u = urls.get(id);
  if (u) URL.revokeObjectURL(u);
  urls.delete(id);
  return dbDelete(id);
}

/** Stores a file for a document of the signed-in traveller (or of `owner`). It then goes through the automatic check. */
export function uploadDocument(docType: string, file: File, owner: string = currentOwner()): Promise<DocRecord> {
  return addRecord(owner, docType, file, file.name, file.type || (/\.pdf$/i.test(file.name) ? "application/pdf" : "application/octet-stream"));
}

/** Replaces the file of an existing document, keeping its type. */
export async function replaceDocument(id: string, file: File, owner: string = currentOwner()): Promise<DocRecord | null> {
  await loadDocuments(owner);
  const cur = own(owner).list.find((r) => r.id === id);
  if (!cur) return null;
  return uploadDocument(cur.docType, file, owner);
}

export async function removeDocument(id: string, owner: string = currentOwner()): Promise<void> {
  await loadDocuments(owner);
  setList(owner, (l) => l.filter((r) => r.id !== id));
  await forget(id);
}

/** An object URL to open or show the file, or null when the file is not kept. Revoked when the document is removed. */
export async function getDocumentUrl(id: string): Promise<string | null> {
  const have = urls.get(id);
  if (have) return have;
  const b = await dbGetBlob(id);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  urls.set(id, u);
  return u;
}

/** Hand review by an expert: accept the document, or ask for a new one with a reason (visible to the traveller). */
export function reviewDocument(id: string, decision: "ok" | "ask", reason: string, by: string, owner: string = currentOwner()) {
  if (decision === "ok") patchRecord(owner, id, { status: "verified", reason: undefined, reviewedBy: by, checkedAt: new Date().toISOString() });
  else patchRecord(owner, id, { status: "needs_attention", reason: reason.trim() || "Upload a clearer or newer copy.", reviewedBy: by, checkedAt: new Date().toISOString() });
}

/** Deletes every stored document (used by the demo reset). */
export async function clearAllDocuments(): Promise<void> {
  for (const t of timers.values()) window.clearTimeout(t);
  timers.clear();
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls.clear();
  memMeta.clear();
  memBlobs.clear();
  const db = await openDb();
  if (db) {
    try {
      const t = db.transaction(["meta", "blobs"], "readwrite");
      t.objectStore("meta").clear();
      t.objectStore("blobs").clear();
      await done(t);
    } catch {}
  }
  for (const [owner, o] of owners) {
    o.list = [];
    o.loaded = false;
    o.loading = undefined;
    emit(owner);
    // Anyone still looking gets their documents back (the demo traveller is seeded again).
    if (listeners.get(owner)?.size) void loadDocuments(owner).then(() => emit(owner, false));
  }
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(SEED_KEY) || k === REQ_KEY) localStorage.removeItem(k);
  } catch {}
}

/* ---------------------------------------------------------------- hooks */

export interface DocsApi {
  docs: DocRecord[];
  /** False until IndexedDB has been read. */
  ready: boolean;
  owner: string | null;
  /** The record for a document type, if any. */
  get: (docType: string) => DocRecord | undefined;
  upload: (docType: string, file: File) => Promise<DocRecord>;
  replace: (id: string, file: File) => Promise<DocRecord | null>;
  remove: (id: string) => Promise<void>;
  review: (id: string, decision: "ok" | "ask", reason: string, by: string) => void;
}

/** The documents of the signed-in traveller, or of `ownerOverride` (an employee, an example case). */
export function useDocuments(ownerOverride?: string | null): DocsApi {
  const { session, ready: sessionReady } = useSession();
  const owner = ownerOverride === undefined ? (sessionReady ? (session?.email ?? "guest") : null) : ownerOverride;
  const [docs, setDocs] = useState<DocRecord[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!owner) return;
    setReady(false);
    setDocs(own(owner).loaded ? own(owner).list : []);
    return subscribeDocuments(owner, (l) => {
      setDocs(l);
      setReady(true);
    });
  }, [owner]);
  const get = useCallback((t: string) => docs.find((d) => d.docType === t), [docs]);
  const o = owner ?? "guest";
  return useMemo(
    () => ({
      docs,
      ready,
      owner,
      get,
      upload: (t, f) => uploadDocument(t, f, o),
      replace: (id, f) => replaceDocument(id, f, o),
      remove: (id) => removeDocument(id, o),
      review: (id, d, reason, by) => reviewDocument(id, d, reason, by, o),
    }),
    [docs, ready, owner, get, o],
  );
}

/** Object URL for a document file. */
export function useDocumentUrl(id: string | null | undefined): string | null | undefined {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setUrl(undefined);
    if (id) void getDocumentUrl(id).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [id]);
  return url;
}

/* ------------------------------------------------------------ derivations */

/** The record that satisfies a playbook document (any record of the wallet that matches, verified ones first). */
export function matchRecord(def: Pick<DocDef, "label" | "test">, docs: DocRecord[]): DocRecord | undefined {
  const rank = (r: DocRecord) => (r.status === "verified" ? 0 : r.status === "needs_attention" ? 2 : 1);
  return docs
    .filter((r) => !r.docType.startsWith("proof:") && (def.test(r.docType) || r.docType === def.label))
    .sort((a, b) => rank(a) - rank(b) || a.docType.length - b.docType.length)[0];
}

/** Names of the documents that count as ready in the wallet (verified uploads). */
export const verifiedNames = (docs: DocRecord[]) => docs.filter((d) => d.status === "verified" && !d.docType.startsWith("proof:")).map((d) => d.docType);

export const proofType = (taskId: string) => `proof:${taskId}`;

/** What to photograph as proof that a step is done. */
export function proofHint(task: Pick<Task, "id" | "category">): string {
  const byId: Record<string, string> = {
    "health-insurance": "your insurance certificate",
    "criminal-record": "the certificate you received",
    legalisation: "the legalised document",
    "student-visa": "the visa in your passport",
    accommodation: "the signed contract or the receipt of the deposit",
    empadronamiento: "your padrón certificate",
    tie: "the resguardo (the receipt of your fingerprints) or your TIE card",
    "eu-registration": "your registration certificate",
    bank: "the account confirmation or your new card",
    phone: "the SIM contract or a screenshot of your plan",
    transport: "your transport card",
    "social-security": "your Social Security number document",
    "stay-renewal": "the resguardo of the application",
    "study-to-work": "the resguardo of the application",
  };
  if (byId[task.id]) return byId[task.id];
  const byCat: Record<string, string> = { Insurance: "your insurance certificate", Bank: "the account confirmation", Registration: "the certificate or receipt", Phone: "the SIM contract", Transport: "your transport card" };
  return byCat[task.category] ?? "the receipt, certificate or confirmation";
}

/** Proof is not meaningful for these steps (nothing is handed back). */
export const NO_PROOF_STEPS = new Set(["student-work", "padron-baja"]);

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatUploaded(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/* ------------------------------------------------- requests (employer) */

const REQ_KEY = "nomad-doc-requests";
/** When HR asked an employee for a document: `${owner}|${docType}` -> ISO time. Demo of the request flow. */
export function readRequests(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(REQ_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
export function writeRequest(owner: string, docType: string, on: boolean) {
  const all = readRequests();
  if (on) all[`${owner}|${docType}`] = new Date().toISOString();
  else delete all[`${owner}|${docType}`];
  try {
    localStorage.setItem(REQ_KEY, JSON.stringify(all));
  } catch {}
}

/* ------------------------------------------------------------ specimens */

type Kind = "passport" | "visa" | "insurance" | "padron" | "admission" | "lease" | "generic";

interface Spec {
  bg: string;
  accent: string;
  title: string;
  subtitle: string;
  rows: [string, string][];
  photo?: boolean;
  mrz?: [string, string];
  seal?: string;
  footer?: string;
}

const P = {
  name: "Valentina Ríos",
  passport: "G03183318",
};
const parts = (n: string) => n.trim().split(/s+/);
const plain = (n: string) => n.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
const surname = (n: string) => plain(parts(n).length > 1 ? parts(n).slice(-1)[0] : n);
const given = (n: string) => plain(parts(n).length > 1 ? parts(n).slice(0, -1).join(" ") : n);

function specFor(kind: Kind, title = "Document", person = P.name): Spec {
  switch (kind) {
    case "passport":
      return {
        bg: "#f4eedc",
        accent: "#7a1f3d",
        title: "PASSPORT / PASAPORTE",
        subtitle: "ESTADOS UNIDOS MEXICANOS (fictional specimen)",
        photo: true,
        rows: [
          ["Type / Tipo", "P"],
          ["Passport No.", P.passport],
          ["Surname / Apellidos", surname(person)],
          ["Given names / Nombres", given(person)],
          ["Nationality", "MEXICANA"],
          ["Date of birth", "14 MAR 2004"],
          ["Sex", "F"],
          ["Place of birth", "CIUDAD DE MEXICO"],
          ["Date of issue", "02 FEB 2024"],
          ["Date of expiry", "01 FEB 2034"],
        ],
        mrz: [`P<MEX${surname(person)}<<${given(person)}`.replace(/[^A-Z<]/g, "<").padEnd(44, "<").slice(0, 44), `${P.passport}0MEX0403145F3402013<<<<<<<<<<<<<<04`],
      };
    case "visa":
      return {
        bg: "#e4f0ec",
        accent: "#14633f",
        title: "VISADO / VISA",
        subtitle: "ESPAÑA, Ministerio de Asuntos Exteriores (specimen)",
        seal: "D",
        rows: [
          ["Type", "D, ESTUDIOS / STUDIES"],
          ["Valid from", "15 OCT 2026"],
          ["Valid until", "15 OCT 2027"],
          ["Entries", "MULTIPLE"],
          ["Holder", person.toUpperCase()],
          ["Passport No.", P.passport],
          ["Visa No.", "VD0000000000"],
        ],
        mrz: ["V<ESPRIOS<<VALENTINA<<<<<<<<<<<<<<<<<<<<<<<<", "VD00000000<0MEX0403145F2710151<<<<<<<<<<<<<<<<<<<<"],
      };
    case "insurance":
      return {
        bg: "#eef3fb",
        accent: "#2330e8",
        title: "Health insurance certificate",
        subtitle: "Certificado de seguro de salud, specimen policy",
        rows: [
          ["Policy number", "SP-2026-000318"],
          ["Insured", person],
          ["Passport", P.passport],
          ["Coverage", "Medical, hospital, repatriation"],
          ["Territory", "Spain, full coverage"],
          ["Copayments", "None"],
          ["Valid from", "01 SEP 2026"],
          ["Valid until", "31 AUG 2027"],
        ],
        footer: "Issued by Specimen Salud S.A. This is a generated demo document, not a real policy.",
      };
    case "padron":
      return {
        bg: "#f6efe7",
        accent: "#a3202c",
        title: "Volante de empadronamiento",
        subtitle: "Ayuntamiento de Madrid, Padrón Municipal de Habitantes (specimen)",
        rows: [
          ["Name", person],
          ["Document", `Passport ${P.passport}`],
          ["Address", "Calle de Ejemplo 1, 3ºB, 28015 Madrid"],
          ["District", "Moncloa-Aravaca"],
          ["Registered since", "24 NOV 2026"],
          ["Issued on", "26 NOV 2026"],
          ["Reference", "PAD-0000-0318"],
        ],
        seal: "AYTO",
        footer: "Documento de ejemplo. No tiene validez oficial.",
      };
    case "admission":
      return {
        bg: "#f1effb",
        accent: "#13155e",
        title: "Letter of admission",
        subtitle: "Universidad Pontificia Comillas, ICAI (specimen)",
        rows: [
          ["Student", person],
          ["Programme", "Master's degree (2 years)"],
          ["Start date", "21 SEP 2026"],
          ["Enrolment fees", "Paid in full"],
          ["Student ID", "ICAI-000318"],
          ["Issued by", "International Office"],
        ],
        footer: "Generated demo document. It has no academic or legal value.",
      };
    case "lease":
      return {
        bg: "#f3f1ea",
        accent: "#3b4a8f",
        title: "Contrato de arrendamiento",
        subtitle: "Rental agreement for a dwelling, Madrid (specimen)",
        rows: [
          ["Tenant", person],
          ["Landlord", "SPECIMEN PROPIEDADES S.L."],
          ["Dwelling", "Calle de Ejemplo 1, 3ºB, 28015 Madrid"],
          ["Monthly rent", "EUR 850"],
          ["Term", "12 months from 01 NOV 2026"],
          ["Deposit", "EUR 1,700"],
        ],
        footer: "Generated demo document. Not a real contract.",
      };
    default:
      return {
        bg: "#f2f3fb",
        accent: "#6a5cff",
        title,
        subtitle: "Demo document",
        rows: [
          ["Name", person],
          ["Reference", "DEMO-0000-0318"],
          ["Issued on", "12 NOV 2026"],
          ["Status", "Valid"],
        ],
        footer: "Generated demo document, not a real one.",
      };
  }
}

/** Draws a fictional document on a canvas and returns it as a JPEG blob. Always carries a SPECIMEN, DEMO watermark. */
export function renderSpecimen(kind: Kind, title?: string, person?: string): Promise<Blob | null> {
  const s = specFor(kind, title, person);
  const W = 1000;
  const H = kind === "padron" || kind === "admission" || kind === "lease" || kind === "insurance" || kind === "generic" ? 1300 : 700;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  if (!x) return Promise.resolve(null);
  const sans = "Arial, Helvetica, sans-serif";
  const mono = "Consolas, 'Courier New', monospace";
  x.fillStyle = s.bg;
  x.fillRect(0, 0, W, H);
  // guilloche-like fine lines
  x.strokeStyle = s.accent + "14";
  x.lineWidth = 1;
  for (let i = -H; i < W; i += 14) {
    x.beginPath();
    x.moveTo(i, 0);
    x.lineTo(i + H, H);
    x.stroke();
  }
  // header
  x.fillStyle = s.accent;
  x.fillRect(0, 0, W, 112);
  x.fillStyle = "#fff";
  x.font = `700 36px ${sans}`;
  x.fillText(s.title, 44, 58);
  x.font = `400 20px ${sans}`;
  x.fillText(s.subtitle, 44, 90);
  if (s.seal) {
    x.beginPath();
    x.arc(W - 90, 56, 38, 0, Math.PI * 2);
    x.fillStyle = "rgba(255,255,255,.16)";
    x.fill();
    x.fillStyle = "#fff";
    x.font = `800 ${s.seal.length > 2 ? 22 : 34}px ${sans}`;
    x.textAlign = "center";
    x.fillText(s.seal, W - 90, s.seal.length > 2 ? 63 : 68);
    x.textAlign = "left";
  }
  // photo
  let top = 160;
  let left = 44;
  if (s.photo) {
    x.fillStyle = "#cfd2e6";
    x.fillRect(44, 150, 230, 290);
    x.fillStyle = "#9da2c6";
    x.beginPath();
    x.arc(159, 270, 52, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.ellipse(159, 420, 96, 80, 0, Math.PI, 0);
    x.fill();
    left = 310;
  }
  // fields
  const cols = s.photo ? 2 : kind === "visa" ? 2 : 1;
  const colW = (W - left - 44) / cols;
  const rowH = s.photo || kind === "visa" ? 66 : 78;
  s.rows.forEach(([k, v], i) => {
    const cx = left + (i % cols) * colW;
    const cy = top + Math.floor(i / cols) * rowH;
    x.fillStyle = "#6c6f93";
    x.font = `500 15px ${sans}`;
    x.fillText(k, cx, cy + 14);
    x.fillStyle = "#13155e";
    x.font = `600 ${s.photo || kind === "visa" ? 24 : 28}px ${sans}`;
    x.fillText(v, cx, cy + 46, colW - 16);
  });
  // MRZ
  if (s.mrz) {
    x.fillStyle = "rgba(255,255,255,.65)";
    x.fillRect(0, H - 150, W, 150);
    x.fillStyle = "#13155e";
    x.font = `600 28px ${mono}`;
    x.fillText(s.mrz[0], 40, H - 86, W - 80);
    x.fillText(s.mrz[1], 40, H - 40, W - 80);
  }
  // text lines and footer on long documents
  if (H > 900) {
    x.fillStyle = "#d3d6ea";
    for (let i = 0; i < 6; i++) x.fillRect(44, 150 + s.rows.length * 78 + 40 + i * 34, i % 3 === 2 ? 520 : 912, 10);
    if (s.footer) {
      x.fillStyle = "#6c6f93";
      x.font = `400 18px ${sans}`;
      x.fillText(s.footer, 44, H - 70, W - 88);
    }
    // signature + stamp
    x.strokeStyle = s.accent;
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(60, H - 190);
    x.bezierCurveTo(120, H - 250, 160, H - 130, 230, H - 200);
    x.stroke();
    x.beginPath();
    x.arc(W - 170, H - 190, 62, 0, Math.PI * 2);
    x.lineWidth = 4;
    x.stroke();
    x.fillStyle = s.accent;
    x.font = `700 16px ${sans}`;
    x.textAlign = "center";
    x.fillText("SPECIMEN", W - 170, H - 184);
    x.textAlign = "left";
  }
  // watermark
  x.save();
  x.translate(W / 2, H / 2);
  x.rotate(-0.42);
  x.fillStyle = "rgba(19,21,94,.09)";
  x.font = `800 ${Math.round(W * 0.095)}px ${sans}`;
  x.textAlign = "center";
  const step = H > 900 ? 230 : 170;
  for (let y = -H; y <= H; y += step) x.fillText("SPECIMEN, DEMO", 0, y);
  x.restore();
  x.fillStyle = "#13155e";
  x.font = `700 14px ${sans}`;
  x.fillText("SPECIMEN, DEMO", W - 170, H - 14);
  return new Promise((res) => c.toBlob((b) => res(b), "image/jpeg", 0.86));
}

/** Makes a demo file for a document (used by the simulated employee upload and by example cases). */
export async function demoFile(label: string, person?: string): Promise<File | null> {
  const kind = kindForLabel(label);
  const blob = await renderSpecimen(kind, label, person);
  if (!blob) return null;
  const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "document";
  return new File([blob], `${slug}-specimen.jpg`, { type: "image/jpeg" });
}

function kindForLabel(label: string): Kind {
  if (/passport|pasaporte/i.test(label) && !/visa/i.test(label)) return "passport";
  if (/visa/i.test(label)) return "visa";
  if (/insurance|seguro/i.test(label)) return "insurance";
  if (/padr[oó]n|empadron/i.test(label)) return "padron";
  if (/admission|enrol/i.test(label)) return "admission";
  if (/contract|lease|rental/i.test(label)) return "lease";
  return "generic";
}

/** Stores a generated demo file as if the owner had uploaded it (already verified). */
async function seedOne(owner: string, docType: string, kind: Kind, person?: string) {
  const blob = await renderSpecimen(kind, docType, person);
  if (!blob) return;
  const slug = kind === "generic" ? "document" : kind;
  await addRecord(owner, docType, blob, `${slug}-specimen.jpg`, "image/jpeg", { specimen: true, status: "verified", checkedAt: new Date().toISOString() });
}

/** Seeds the example documents of an expert-console case once (the cases are fictional applicants). */
export async function ensureExampleDocs(caseId: string, labels: string[], ready: boolean[]): Promise<void> {
  const owner = `example:${caseId}`;
  await loadDocuments(owner);
  const key = `${SEED_KEY}${owner}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {}
  for (let i = 0; i < labels.length; i++) if (ready[i]) await seedOne(owner, labels[i], kindForLabel(labels[i]), "Example Applicant");
}

/* --------------------------------------------------------- demo traveller */

const SEED_KEY = "nomad-docs-seeded:";

const SEEDS: { match: RegExp; kind: Kind }[] = [
  { match: /^passport and visa/i, kind: "visa" },
  { match: /^(passport|identity document|valid identity document)(?!.*visa)/i, kind: "passport" },
  { match: /health insurance|proof of health insurance/i, kind: "insurance" },
  { match: /empadronamiento|volante de/i, kind: "padron" },
  { match: /^admission letter/i, kind: "admission" },
  { match: /^rental contract/i, kind: "lease" },
];

/** First time the demo traveller opens the app: her wallet already holds the documents she would plausibly have. The passport photo is left out on purpose. */
async function maybeSeed(owner: string) {
  if (owner !== DEMO_EMAIL) return;
  const key = `${SEED_KEY}${owner}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {}
  const v = personas.find((p) => p.id === "valentina");
  if (!v) return;
  const names = walletOf(buildChecklist(v.destinationId, v.nationality, v.purpose), []).all.map(([d]) => d);
  const have = new Set(own(owner).list.map((r) => r.docType));
  for (const n of names) {
    if (have.has(n)) continue;
    const s = SEEDS.find((x) => x.match.test(n));
    if (s) await seedOne(owner, n, s.kind, v.name);
  }
}

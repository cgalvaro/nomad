// Static build for GitHub Pages: API routes cannot be exported, so every file under app/api is renamed
// (*.pages-aside) before `next build` with GITHUB_PAGES=true, and always restored afterwards, even on failure or
// Ctrl+C. Files are renamed one by one (not the folder) so a running dev server holding the folder does not block it.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, renameSync, writeFileSync, rmSync, cpSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const api = join(root, "app", "api");
const SUFFIX = ".pages-aside";

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
/* Next on Windows exports the router's per-segment prefetch files into nested folders (out/city/__next.city/__PAGE__.txt)
   but the client requests flat names (out/city/__next.city.__PAGE__.txt); every such prefetch would 404. Flatten them. */
function flattenSegmentFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) {
      for (const f of walk(p)) {
        const rel = f.slice(p.length + 1).split(/[\\/]/).join(".");
        renameSync(f, join(dir, `${e.name}.${rel}`));
      }
      rmSync(p, { recursive: true, force: true });
    } else flattenSegmentFiles(p);
  }
}
function restore() {
  for (const f of walk(api)) if (f.endsWith(SUFFIX)) renameSync(f, f.slice(0, -SUFFIX.length));
}
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { restore(); process.exit(130); });

restore(); // recover from a previously interrupted run
for (const f of walk(api)) renameSync(f, f + SUFFIX);

let code = 1;
try {
  const bin = join(root, "node_modules", "next", "dist", "bin", "next");
  const r = spawnSync(process.execPath, [bin, "build"], { cwd: root, stdio: "inherit", env: { ...process.env, GITHUB_PAGES: "true" } });
  code = r.status ?? 1;
  if (code === 0) {
    // With a custom distDir (.next-pages) the static export lands there; publish it as out/.
    rmSync(join(root, "out"), { recursive: true, force: true });
    cpSync(join(root, ".next-pages"), join(root, "out"), { recursive: true });
    flattenSegmentFiles(join(root, "out"));
    writeFileSync(join(root, "out", ".nojekyll"), ""); // lets GitHub Pages serve the _next folder
  }
} finally {
  restore();
}
process.exit(code);

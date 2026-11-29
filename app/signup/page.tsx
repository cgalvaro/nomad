"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { AuthShell, FIELD, FormError, LABEL, PasswordField, SpacePicker } from "@/components/auth/AuthShell";
import { createAccount, enter, parseSpace, writeSession, type Space } from "@/lib/session";
import { useApp } from "@/lib/store";

const HEADLINE: Record<Space, string> = {
  traveller: "Create your account and plan your move",
  university: "Create your University space",
  company: "Create your Company space",
  expert: "Apply as a Nomad expert",
  mentor: "Join as a mentor or ambassador",
};

function SignUpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { switchAccount } = useApp();
  const q = params.get("space");
  const [space, setSpace] = useState<Space>(parseSpace(q));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (q) setSpace(parseSpace(q));
  }, [q]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (name.trim().length < 2) return setError("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Use at least 8 characters for the password.");
    setBusy(true);
    try {
      const [res] = await Promise.all([createAccount(name, email, password), new Promise((r) => setTimeout(r, 450))]);
      if (!res.ok) {
        setError(res.error);
        setBusy(false);
        return;
      }
      const entry = enter(res.auth, space, true);
      switchAccount(res.auth.email, entry.store);
      writeSession(entry.session);
      router.push(entry.dest);
    } catch {
      setError("This browser cannot do a secure sign up. Try a current version of Chrome, Safari or Firefox.");
      setBusy(false);
    }
  }

  return (
    <AuthShell space={space}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
        <h1 className="display text-[36px] sm:text-[46px]">{HEADLINE[space]}</h1>
        <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
          <div>
            <span className={LABEL}>I am joining as</span>
            <SpacePicker value={space} onChange={setSpace} expertLabel="Apply as an expert" />
          </div>
          <div>
            <label htmlFor="name" className={LABEL}>
              Full name
            </label>
            <input id="name" className={FIELD} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="First and last name" required />
          </div>
          <div>
            <label htmlFor="email" className={LABEL}>
              Email
            </label>
            <input id="email" type="email" className={FIELD} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required />
          </div>
          <PasswordField value={password} onChange={setPassword} autoComplete="new-password" hint="At least 8 characters." />
          <FormError>{error}</FormError>
          <button type="submit" className="btn-primary w-full !py-4 text-[16px]" disabled={busy}>
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Creating your account
              </>
            ) : space === "expert" ? (
              "Apply as an expert"
            ) : space === "mentor" ? (
              "Create my mentor account"
            ) : (
              "Create account"
            )}
          </button>
        </form>
        <p className="mt-6 text-[15px] text-ink-2">
          Already have an account?{" "}
          <Link href={`/signin?space=${space}`} className="font-semibold text-ink underline underline-offset-4">
            Sign in
          </Link>
        </p>
        <p className="mt-8 max-w-[46ch] text-[13px] leading-relaxed text-muted">This is a demo. Your account lives in this browser only, and nothing is sent anywhere.</p>
      </motion.div>
    </AuthShell>
  );
}

export default function SignUp() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <SignUpForm />
    </Suspense>
  );
}

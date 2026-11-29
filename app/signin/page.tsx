"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { AuthShell, FIELD, FormError, LABEL, PasswordField, SpacePicker } from "@/components/auth/AuthShell";
import { authenticate, enter, parseSpace, writeSession, type Space } from "@/lib/session";
import { useApp } from "@/lib/store";

const HEADLINE: Record<Space, string> = {
  traveller: "Welcome back to your move",
  university: "Sign in to the University space",
  company: "Sign in to the Company space",
  expert: "Sign in to the Expert console",
  mentor: "Sign in to the Mentor space",
};

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { switchAccount } = useApp();
  const q = params.get("space");
  const [space, setSpace] = useState<Space>(parseSpace(q));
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
    setBusy(true);
    setError("");
    try {
      const [auth] = await Promise.all([authenticate(email, password), new Promise((r) => setTimeout(r, 450))]);
      if (!auth) {
        setError("Wrong email or password");
        setBusy(false);
        return;
      }
      const entry = enter(auth, space);
      switchAccount(auth.email, entry.store);
      writeSession(entry.session);
      router.push(entry.dest);
    } catch {
      setError("This browser cannot do a secure sign in. Try a current version of Chrome, Safari or Firefox.");
      setBusy(false);
    }
  }

  return (
    <AuthShell space={space}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
        <h1 className="display text-[36px] sm:text-[46px]">{HEADLINE[space]}</h1>
        <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
          <div>
            <span className={LABEL}>Space</span>
            <SpacePicker value={space} onChange={setSpace} />
          </div>
          <div>
            <label htmlFor="email" className={LABEL}>
              Email
            </label>
            <input id="email" type="email" className={FIELD} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required />
          </div>
          <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />
          <FormError>{error}</FormError>
          <button type="submit" className="btn-primary w-full !py-4 text-[16px]" disabled={busy || !email.trim() || !password}>
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Signing in
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>
        <p className="mt-6 text-[15px] text-ink-2">
          New to Nomad?{" "}
          <Link href={`/signup?space=${space}`} className="font-semibold text-ink underline underline-offset-4">
            Sign up
          </Link>
        </p>
        <p className="mt-8 max-w-[46ch] text-[13px] leading-relaxed text-muted">Demo accounts: demo@nomad.es (with sample data, in the Mentor space it is Camila Herrera) and onboarding@nomad.es (starts from scratch), password nomad1234.</p>
      </motion.div>
    </AuthShell>
  );
}

export default function SignIn() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <SignInForm />
    </Suspense>
  );
}

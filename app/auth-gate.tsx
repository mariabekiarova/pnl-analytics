"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(), password,
      });
      if (authError) setError("Unable to sign in. Check your credentials and try again.");
      else setPassword("");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signOut({ scope: "local" });
      if (authError) setError("Sign-out request failed. Please try again.");
    } catch {
      setError("Unable to complete sign-out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (session === undefined) {
    return <main className="grid min-h-screen place-items-center" role="status">Checking session…</main>;
  }

  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4">
        <section className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-lg">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">P&amp;L Analytics</p>
          <h1 className="mb-2 text-3xl font-semibold">Sign in</h1>
          <p className="mb-6 text-sm text-muted-foreground">Access your private financial dashboard.</p>
          <form onSubmit={signIn} className="space-y-4">
            <label className="block text-sm font-medium" htmlFor="auth-email">Email</label>
            <input id="auth-email" type="email" autoComplete="username" required value={email}
              onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground" />
            <label className="block text-sm font-medium" htmlFor="auth-password">Password</label>
            <input id="auth-password" type="password" autoComplete="current-password" required value={password}
              onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground" />
            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-50">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col items-end gap-2">
        {error && <p role="alert" className="rounded-lg border border-border bg-card p-2 text-sm text-red-500">{error}</p>}
        <button type="button" onClick={signOut} disabled={busy}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-card-foreground shadow-md disabled:opacity-50">
          {busy ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </>
  );
}

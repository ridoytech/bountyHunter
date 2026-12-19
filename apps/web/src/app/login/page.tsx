"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { getDictionary } from "@bounty/shared";
import { useAppLocale } from "@/components/providers";
import { getSupabaseClient } from "@/lib/supabase";

export default function LoginPage() {
  const { locale } = useAppLocale();
  const t = getDictionary(locale);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase env vars are not configured yet on this deployment.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
        setStatus("Signed in successfully.");
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
        });
        if (err) throw err;
        setStatus("Account created. Check your email if confirmation is enabled.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink() {
    setError(null);
    setStatus(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase env vars are not configured yet on this deployment.");
      return;
    }
    if (!email) {
      setError("Please enter your email first.");
      return;
    }
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (err) throw err;
      setStatus(t.auth.magicLinkSent);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px]">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-[14px] text-[var(--label-2)] hover:text-[var(--label)]"
        >
          <ArrowLeft size={16} />
          <span>{t.nav.today}</span>
        </Link>

        <div className="grouped p-6">
          <div className="mb-6 flex flex-col items-center text-center">
            <img
              src="/logo.jpg"
              alt="Bounty Hunter"
              className="h-24 w-24 rounded-2xl object-cover ring-1 ring-white/10"
            />
            <h1 className="mt-4 text-[24px] font-bold tracking-tight">
              {t.brand}
            </h1>
            <p className="mt-1 text-[14px] text-[var(--label-2)]">{t.tagline}</p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-2)] p-1">
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`h-9 rounded-lg text-[14px] font-medium transition ${
                mode === "signin"
                  ? "bg-[var(--surface)] text-[var(--label)]"
                  : "text-[var(--label-2)]"
              }`}
            >
              {t.auth.signInBtn}
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`h-9 rounded-lg text-[14px] font-medium transition ${
                mode === "signup"
                  ? "bg-[var(--surface)] text-[var(--label)]"
                  : "text-[var(--label-2)]"
              }`}
            >
              {t.auth.signUpBtn}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[13px] font-medium text-[var(--label-2)]"
              >
                {t.auth.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[13px] font-medium text-[var(--label-2)]"
              >
                {t.auth.passwordLabel}
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-[var(--negative-soft)] px-3 py-2 text-[13px] text-[var(--negative)]">
                {error}
              </p>
            )}
            {status && (
              <p className="rounded-xl bg-[var(--positive-soft)] px-3 py-2 text-[13px] text-[var(--positive)]">
                {status}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading
                ? t.common.loading
                : mode === "signin"
                  ? t.auth.signInBtn
                  : t.auth.signUpBtn}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleMagicLink}
              className="btn-secondary w-full"
            >
              {t.auth.magicLinkBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

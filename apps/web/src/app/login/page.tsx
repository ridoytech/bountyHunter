"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginLocal, signupLocal } from "@/lib/auth-store";
import { getSupabaseClient } from "@/lib/supabase";
import { useAppLocale, useAuth } from "@/components/providers";

export default function LoginPage() {
  const router = useRouter();
  const { locale, setLocale } = useAppLocale();
  const { setSession } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (mode === "signin") {
      const res = loginLocal(email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSession(res.session);
      router.replace(res.session.role === "admin" ? "/admin" : "/");
    } else {
      const res = signupLocal(name, email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSession(res.session);
      router.replace(res.session.role === "admin" ? "/admin" : "/");
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setInfo(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setInfo(
        locale === "bn"
          ? "Google লগইন চালু করতে Vercel-এ Supabase env vars যোগ করতে হবে।"
          : "Add Supabase env vars on Vercel to enable Google Sign-In.",
      );
      return;
    }
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (oauthErr) {
      setError(oauthErr.message);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-[#090a0c] px-4 py-8">
      {/* Quiet top-right language toggle */}
      <div className="flex w-full justify-end">
        <button
          type="button"
          onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
          className="no-focus-ring h-8 rounded-full bg-[#1c1c1e] px-3.5 text-[12px] font-medium text-[var(--label-2)] transition hover:text-[var(--label)]"
        >
          {locale === "bn" ? "English" : "বাংলা"}
        </button>
      </div>

      {/* Centered SuperMoc / Apple iOS Settings-style Login (NO outer wrapper card!) */}
      <div className="w-full max-w-[348px]">
        {/* Logo + Title + Subtitle */}
        <div className="mb-7 flex flex-col items-center text-center">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-[72px] w-[72px] rounded-[18px] object-cover shadow-lg ring-1 ring-white/10"
          />
          <h1 className="mt-4 text-[26px] font-bold leading-tight tracking-tight text-white">
            Bounty Hunter
          </h1>
          <p className="mt-1 text-[13px] text-[#8e8e93]">
            {locale === "bn"
              ? "Journal, Risk Management & Discipline"
              : "Journal, Risk Management & Discipline"}
          </p>
        </div>

        {/* Section label */}
        <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-[#8e8e93]">
          {mode === "signin"
            ? locale === "bn"
              ? "সাইন ইন"
              : "SIGN IN"
            : locale === "bn"
              ? "রেজিস্টার"
              : "REGISTER"}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Apple iOS Inset Grouped Inline Form */}
          <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#16171b]">
            {mode === "signup" && (
              <label className="flex h-[48px] items-center border-b border-white/[0.08] px-4">
                <span className="w-[88px] shrink-0 text-[14px] font-semibold text-white">
                  {locale === "bn" ? "নাম" : "Name"}
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ridoy"
                  className="no-focus-ring w-full bg-transparent text-[14px] text-white outline-none placeholder:text-[#636366]"
                />
              </label>
            )}

            <label className="flex h-[48px] items-center border-b border-white/[0.08] px-4">
              <span className="w-[88px] shrink-0 text-[14px] font-semibold text-white">
                {locale === "bn" ? "ইমেইল" : "Email"}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="no-focus-ring w-full bg-transparent text-[14px] text-white outline-none placeholder:text-[#636366]"
              />
            </label>

            <label className="flex h-[48px] items-center px-4">
              <span className="w-[88px] shrink-0 text-[14px] font-semibold text-white">
                {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={locale === "bn" ? "প্রয়োজনীয়" : "Required"}
                className="no-focus-ring w-full bg-transparent text-[14px] text-white outline-none placeholder:text-[#636366]"
              />
            </label>
          </div>

          {error && (
            <p className="mt-3 rounded-[10px] bg-[var(--negative-soft)] px-3 py-2 text-[12px] text-[var(--negative)]">
              {error}
            </p>
          )}
          {info && (
            <p className="mt-3 rounded-[10px] bg-[var(--caution-soft)] px-3 py-2 text-[12px] text-[var(--caution)]">
              {info}
            </p>
          )}

          {/* Full-width primary button right under the grouped list */}
          <button
            type="submit"
            className="no-focus-ring mt-4 flex h-[48px] w-full items-center justify-center rounded-[12px] bg-[#0a84ff] text-[15px] font-semibold text-white transition hover:bg-[#409cff] active:scale-[0.985]"
          >
            {mode === "signin"
              ? locale === "bn"
                ? "এগিয়ে যাও"
                : "Continue"
              : locale === "bn"
                ? "রেজিস্টার"
                : "Create account"}
          </button>
        </form>

        {/* Bottom Login / Register switch link (no toggle!) */}
        <p className="mt-3.5 text-center text-[12.5px] text-[#8e8e93]">
          {mode === "signin" ? (
            <>
              {locale === "bn" ? "একাউন্ট নেই? " : "Don’t have an account? "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setInfo(null);
                }}
                className="no-focus-ring font-semibold text-[#0a84ff] hover:underline"
              >
                {locale === "bn" ? "রেজিস্টার" : "Register"}
              </button>
            </>
          ) : (
            <>
              {locale === "bn" ? "আগেই একাউন্ট আছে? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setInfo(null);
                }}
                className="no-focus-ring font-semibold text-[#0a84ff] hover:underline"
              >
                {locale === "bn" ? "সাইন ইন" : "Sign in"}
              </button>
            </>
          )}
        </p>

        {/* Thin divider with "or" */}
        <div className="my-5 flex items-center gap-3 text-[11px] text-[#636366]">
          <span className="h-[0.5px] flex-1 bg-white/10" />
          <span>{locale === "bn" ? "অথবা" : "or"}</span>
          <span className="h-[0.5px] flex-1 bg-white/10" />
        </div>

        {/* Clean compact Google button matching SuperMoc screenshot */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="no-focus-ring flex h-[44px] w-full max-w-[280px] items-center justify-center gap-2.5 rounded-[8px] bg-white px-4 text-[13.5px] font-medium text-[#1f1f1f] shadow-sm transition hover:bg-neutral-100 active:scale-[0.985]"
          >
            <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>
              {locale === "bn" ? "Google দিয়ে চালিয়ে যাও" : "Continue with Google"}
            </span>
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center gap-1.5 text-center text-[11px] text-[#636366]">
          <Link
            href="/admin/login"
            className="no-focus-ring font-medium text-[#8e8e93] hover:text-white hover:underline"
          >
            {locale === "bn" ? "Admin Panel-এ লগইন করো →" : "Sign in to Admin Panel →"}
          </Link>
          <span className="tabular">Admin: admin@bountyhunter.app · admin123</span>
        </div>
      </div>

      {/* Subtle footer */}
      <footer className="text-center text-[11px] text-[#636366]">
        Bounty Hunter · Educational Forex Tracker
      </footer>
    </div>
  );
}

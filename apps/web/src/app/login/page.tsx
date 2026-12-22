"use client";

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
      router.replace("/");
    } else {
      const res = signupLocal(name, email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSession(res.session);
      router.replace("/");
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12">
      {/* Quiet top-right language switcher */}
      <button
        type="button"
        onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
        className="no-focus-ring fixed right-5 top-5 h-9 rounded-full bg-[var(--surface)] px-4 text-[13px] font-medium text-[var(--label-2)] transition hover:text-[var(--label)]"
      >
        {locale === "bn" ? "English" : "বাংলা"}
      </button>

      {/* Pure Apple HIG grouped card: #1C1C1E surface on #000000 bg, zero borders, zero glow */}
      <div className="w-full max-w-[388px] rounded-[28px] bg-[var(--surface)] px-6 py-8 sm:px-8">
        <div className="mb-7 flex flex-col items-center text-center">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-[68px] w-[68px] rounded-[18px] object-cover"
          />
          <h1 className="mt-4 text-[28px] font-bold leading-[34px] tracking-tight text-[var(--label)]">
            {mode === "signin"
              ? locale === "bn"
                ? "Bounty Hunter"
                : "Bounty Hunter"
              : locale === "bn"
                ? "নতুন একাউন্ট"
                : "Create account"}
          </h1>
          <p className="mt-1 text-[15px] text-[var(--label-2)]">
            {mode === "signin"
              ? locale === "bn"
                ? "তোমার একাউন্টে সাইন ইন করো।"
                : "Sign in to continue."
              : locale === "bn"
                ? "আবেগে নয়, নিয়মে trade করো।"
                : "Trade by rules, not emotion."}
          </p>
        </div>

        {/* Continue with Google (clean Apple pill) */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="no-focus-ring flex h-[50px] w-full items-center justify-center gap-2.5 rounded-[12px] bg-[#f5f5f7] text-[16px] font-semibold text-[#1d1d1f] transition active:scale-[0.97]"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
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

        <div className="my-5 flex items-center gap-3 text-[13px] text-[var(--label-3)]">
          <span className="h-[0.5px] flex-1 bg-[var(--separator)]" />
          <span>{locale === "bn" ? "অথবা" : "or"}</span>
          <span className="h-[0.5px] flex-1 bg-[var(--separator)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={locale === "bn" ? "নাম" : "Name"}
              className="no-focus-ring input-field h-[50px]"
            />
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={locale === "bn" ? "ইমেইল" : "Email"}
            className="no-focus-ring input-field h-[50px]"
          />

          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={locale === "bn" ? "পাসওয়ার্ড" : "Password"}
            className="no-focus-ring input-field h-[50px]"
          />

          {error && (
            <p className="rounded-[12px] bg-[var(--negative-soft)] px-3.5 py-2.5 text-[13px] text-[var(--negative)]">
              {error}
            </p>
          )}
          {info && (
            <p className="rounded-[12px] bg-[var(--caution-soft)] px-3.5 py-2.5 text-[13px] text-[var(--caution)]">
              {info}
            </p>
          )}

          <button
            type="submit"
            className="no-focus-ring btn-primary mt-2 h-[50px] w-full text-[17px]"
          >
            {mode === "signin"
              ? locale === "bn"
                ? "সাইন ইন"
                : "Sign in"
              : locale === "bn"
                ? "রেজিস্টার"
                : "Register"}
          </button>
        </form>

        {/* Bottom Login / Register link (no toggle) */}
        <p className="mt-6 text-center text-[15px] text-[var(--label-2)]">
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
                className="no-focus-ring font-semibold text-[var(--accent)] hover:underline"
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
                className="no-focus-ring font-semibold text-[var(--accent)] hover:underline"
              >
                {locale === "bn" ? "সাইন ইন" : "Sign in"}
              </button>
            </>
          )}
        </p>
      </div>

      {/* Quiet footnote outside card */}
      <p className="mt-6 text-center text-[12px] text-[var(--label-3)] tabular">
        Admin: admin@bountyhunter.app · admin123
      </p>
    </div>
  );
}

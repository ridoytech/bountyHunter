"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronRight, X } from "lucide-react";
import {
  loadRecentAccounts,
  loginLocal,
  removeRecentAccount,
  signupLocal,
  type RecentAccount,
} from "@/lib/auth-store";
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
  const [recentAccounts, setRecentAccounts] = useState<RecentAccount[]>([]);
  const [showAllAccounts, setShowAllAccounts] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRecentAccounts(loadRecentAccounts());
  }, []);

  const topAccount = recentAccounts[0] ?? null;
  const recentGoogle =
    recentAccounts.find((a) => a.provider === "google") ?? null;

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

  async function handleGoogleLogin(loginHint?: string) {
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
      options: {
        redirectTo: window.location.origin,
        ...(loginHint ? { queryParams: { login_hint: loginHint } } : {}),
      },
    });
    if (oauthErr) {
      setError(oauthErr.message);
    }
  }

  function handleSelectRecent(acc: RecentAccount) {
    setError(null);
    setInfo(null);
    if (acc.provider === "google") {
      void handleGoogleLogin(acc.email);
      return;
    }
    setMode("signin");
    setEmail(acc.email);
    setPassword("");
    setTimeout(() => {
      passwordInputRef.current?.focus();
    }, 40);
  }

  function handleUseAnotherAccount() {
    setMode("signin");
    setEmail("");
    setPassword("");
    setError(null);
    setInfo(null);
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 40);
  }

  function handleForgetAccount(e: React.MouseEvent, targetEmail: string) {
    e.stopPropagation();
    const updated = removeRecentAccount(targetEmail);
    setRecentAccounts(updated);
  }

  const displayedAccounts = showAllAccounts
    ? recentAccounts
    : recentAccounts.slice(0, 1);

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

      {/* Centered Apple iOS Settings-style Login (NO outer wrapper card!) */}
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
            Journal, Risk Management &amp; Discipline
          </p>
        </div>

        {/* Suggested remembered account card (matching iOS grouped style) */}
        {topAccount && (
          <div className="mb-5">
            <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#16171b]">
              {displayedAccounts.map((acc) => {
                const initial = (acc.name || acc.email || "U")
                  .trim()
                  .charAt(0)
                  .toUpperCase();
                return (
                  <div
                    key={acc.email}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectRecent(acc)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectRecent(acc);
                      }
                    }}
                    className="no-focus-ring group flex w-full cursor-pointer items-center gap-3 border-b border-white/[0.08] px-4 py-3 text-left transition hover:bg-white/[0.04] active:bg-white/[0.06]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0a84ff]/20 text-[14px] font-semibold text-[#409cff]">
                      {initial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-semibold text-white">
                        {locale === "bn"
                          ? `${acc.name} হিসেবে চালিয়ে যাও`
                          : `Continue as ${acc.name}`}
                      </div>
                      <div className="flex items-center gap-1.5 truncate text-[12px] text-[#8e8e93]">
                        <span className="truncate">{acc.email}</span>
                        {acc.provider === "google" && (
                          <span className="shrink-0 rounded bg-white/10 px-1.5 py-[1px] text-[10px] font-medium text-white/80">
                            Google
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      title={locale === "bn" ? "সরাও" : "Remove"}
                      onClick={(e) => handleForgetAccount(e, acc.email)}
                      className="no-focus-ring rounded-full p-1 text-[#636366] opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#636366]" />
                  </div>
                );
              })}

              {recentAccounts.length > 1 && !showAllAccounts && (
                <button
                  type="button"
                  onClick={() => setShowAllAccounts(true)}
                  className="no-focus-ring flex h-[38px] w-full items-center justify-center border-b border-white/[0.08] text-[12.5px] font-medium text-[#8e8e93] transition hover:bg-white/[0.04] hover:text-white"
                >
                  {locale === "bn"
                    ? `আরও ${recentAccounts.length - 1}টি একাউন্ট দেখাও`
                    : `Show ${recentAccounts.length - 1} more account${recentAccounts.length > 2 ? "s" : ""}`}
                </button>
              )}

              <button
                type="button"
                onClick={handleUseAnotherAccount}
                className="no-focus-ring flex h-[44px] w-full items-center justify-center text-[13.5px] font-semibold text-[#0a84ff] transition hover:bg-white/[0.04] active:bg-white/[0.06]"
              >
                {locale === "bn"
                  ? "অন্য একাউন্ট ব্যবহার করো"
                  : "Use another account"}
              </button>
            </div>
          </div>
        )}

        {/* Section label */}
        <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-[#8e8e93]">
          {mode === "signin"
            ? topAccount
              ? locale === "bn"
                ? "একাউন্ট পরিবর্তন বা নতুন লগইন"
                : "SWITCH OR CREATE ACCOUNT"
              : locale === "bn"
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
                  autoComplete="name"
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
                ref={emailInputRef}
                type="email"
                required
                autoComplete="email"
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
                ref={passwordInputRef}
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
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

        {/* Clean compact Google button (shows remembered Google account when available) */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void handleGoogleLogin(recentGoogle?.email)}
            className={`no-focus-ring flex min-h-[44px] w-full max-w-[300px] items-center gap-2.5 rounded-[8px] bg-white px-3.5 py-2 text-[13.5px] font-medium text-[#1f1f1f] shadow-sm transition hover:bg-neutral-100 active:scale-[0.985] ${
              recentGoogle ? "justify-between" : "justify-center"
            }`}
          >
            {recentGoogle ? (
              <div className="flex min-w-0 items-center gap-2.5 text-left">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0a84ff]/15 text-[12px] font-semibold text-[#0a84ff]">
                  {(recentGoogle.name || recentGoogle.email)
                    .charAt(0)
                    .toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold leading-tight text-[#1f1f1f]">
                    {locale === "bn"
                      ? `${recentGoogle.name} হিসেবে চালিয়ে যাও`
                      : `Continue as ${recentGoogle.name}`}
                  </div>
                  <div className="truncate text-[11px] leading-tight text-[#5f6368]">
                    {recentGoogle.email}
                  </div>
                </div>
              </div>
            ) : (
              <span>
                {locale === "bn"
                  ? "Google দিয়ে চালিয়ে যাও"
                  : "Continue with Google"}
              </span>
            )}
            <svg
              width="17"
              height="17"
              viewBox="0 0 48 48"
              aria-hidden="true"
              className="shrink-0"
            >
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
          </button>
        </div>
      </div>

      {/* Subtle footer */}
      <footer className="text-center text-[11px] text-[#636366]">
        Bounty Hunter · Educational Forex Tracker
      </footer>
    </div>
  );
}

"use client";

import { Lock, ShieldCheck, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginLocal, signupLocal } from "@/lib/auth-store";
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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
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

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-12"
      style={{
        background:
          "radial-gradient(circle at 20% 15%, rgba(16, 185, 129, 0.14), transparent 42%), radial-gradient(circle at 82% 85%, rgba(239, 68, 68, 0.10), transparent 42%), var(--bg)",
      }}
    >
      <div className="mb-5 flex w-full max-w-[420px] items-center justify-end">
        <button
          type="button"
          onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
          className="btn-secondary h-9 px-3 text-[12px]"
        >
          {locale === "bn" ? "English" : "বাংলা"}
        </button>
      </div>

      <div className="w-full max-w-[420px] rounded-[22px] border border-[var(--separator)] bg-[var(--surface)]/95 p-6 shadow-2xl backdrop-blur-xl md:p-7">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-20 w-20 rounded-2xl object-cover ring-2 ring-[var(--accent)]/40"
          />
          <h1 className="mt-4 text-[26px] font-bold tracking-tight">
            Bounty Hunter
          </h1>
          <p className="mt-1 text-[13px] text-[var(--label-2)]">
            {locale === "bn"
              ? "শৃঙ্খলাবদ্ধ ট্রেডিং জার্নাল ও রিস্ক ম্যানেজমেন্ট প্ল্যাটফর্ম"
              : "Disciplined Trading Journal & Risk Management OS"}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`h-9 rounded-lg text-[13px] font-semibold transition ${
              mode === "signin"
                ? "bg-[var(--accent)] text-[#03150e]"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            {locale === "bn" ? "লগইন" : "Sign in"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`h-9 rounded-lg text-[13px] font-semibold transition ${
              mode === "signup"
                ? "bg-[var(--accent)] text-[#03150e]"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            {locale === "bn" ? "নতুন একাউন্ট" : "Create account"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--label-2)]">
                {locale === "bn" ? "তোমার নাম" : "Your name"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ridoy"
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[var(--label-2)]">
              {locale === "bn" ? "ইমেইল" : "Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[var(--label-2)]">
              {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-[var(--negative)]/30 bg-[var(--negative-soft)] px-3.5 py-2.5 text-[13px] text-[var(--negative)]">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full">
            <Lock size={15} />
            <span>
              {mode === "signin"
                ? locale === "bn"
                  ? "ড্যাশবোর্ডে প্রবেশ করো"
                  : "Enter dashboard"
                : locale === "bn"
                  ? "একাউন্ট তৈরি করো"
                  : "Create account"}
            </span>
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)]/70 p-3 text-[12px] text-[var(--label-2)]">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--label)]">
            <ShieldCheck size={14} className="text-[var(--accent)]" />
            <span>Admin Demo Login</span>
          </div>
          <div className="mt-1 tabular text-[var(--label-3)]">
            admin@bountyhunter.app / admin123
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[var(--label-3)]">
          <TrendingUp size={13} className="text-[var(--accent)]" />
          <span>Educational tool only · No trade signals</span>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginLocal } from "@/lib/auth-store";
import { useAppLocale, useAuth } from "@/components/providers";

export default function AdminLoginPage() {
  const router = useRouter();
  const { locale } = useAppLocale();
  const { setSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = loginLocal(email, password, true);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSession(res.session);
    router.replace("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-[#090a0c] px-4 py-8">
      <div className="flex w-full justify-start">
        <Link
          href="/login"
          className="no-focus-ring rounded-full bg-[#1c1c1e] px-3.5 py-1.5 text-[12px] font-medium text-[#aeaeb2] hover:text-white"
        >
          ← {locale === "bn" ? "ইউজার লগইন" : "User login"}
        </Link>
      </div>

      <div className="w-full max-w-[348px]">
        <div className="mb-7 flex flex-col items-center text-center">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter Admin"
            className="h-[68px] w-[68px] rounded-[18px] object-cover ring-1 ring-white/10"
          />
          <h1 className="mt-4 text-[26px] font-bold leading-tight tracking-tight text-white">
            Admin Panel
          </h1>
          <p className="mt-1 text-[13px] text-[#8e8e93]">
            {locale === "bn"
              ? "ইউজার পারমিশন ও Roadmap / Telegram কন্ট্রোল"
              : "Manage users, Roadmap & Telegram access"}
          </p>
        </div>

        <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-[#8e8e93]">
          {locale === "bn" ? "অ্যাডমিন সাইন ইন" : "ADMIN SIGN IN"}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#16171b]">
            <label className="flex h-[48px] items-center border-b border-white/[0.08] px-4">
              <span className="w-[88px] shrink-0 text-[14px] font-semibold text-white">
                {locale === "bn" ? "ইমেইল" : "Email"}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bountyhunter.app"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Required"
                className="no-focus-ring w-full bg-transparent text-[14px] text-white outline-none placeholder:text-[#636366]"
              />
            </label>
          </div>

          {error && (
            <p className="mt-3 rounded-[10px] bg-[var(--negative-soft)] px-3 py-2 text-[12px] text-[var(--negative)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="no-focus-ring mt-4 flex h-[48px] w-full items-center justify-center rounded-[12px] bg-[#0a84ff] text-[15px] font-semibold text-white transition hover:bg-[#409cff] active:scale-[0.985]"
          >
            {locale === "bn" ? "Admin Panel-এ প্রবেশ করো" : "Open Admin Panel"}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-[#636366] tabular">
          admin@bountyhunter.app · admin123
        </p>
      </div>

      <footer className="text-center text-[11px] text-[#636366]">
        Bounty Hunter · Admin Console
      </footer>
    </div>
  );
}

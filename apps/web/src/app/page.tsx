"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ChevronRight, Clock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getDictionary } from "@bounty/shared";
import { useAppLocale } from "@/components/providers";
import { fetchApiHealth } from "@/lib/api";

export default function TodayPage() {
  const { locale } = useAppLocale();
  const t = getDictionary(locale);

  const health = useQuery({
    queryKey: ["api-health"],
    queryFn: fetchApiHealth,
    refetchInterval: 60_000,
  });

  const apiConfigured = Boolean(process.env.NEXT_PUBLIC_API_URL);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-medium text-[var(--accent)]">
            {t.common.phaseBadge}
          </span>
          <h1 className="mt-2 text-[34px] font-bold leading-[41px] tracking-tight">
            {t.nav.today}
          </h1>
          <p className="mt-1 text-[15px] text-[var(--label-2)] tabular">
            {t.today.dayPrefix} 1 {t.today.of140} · {t.today.weekPrefix} 1 · 20 Dec 2026
          </p>
        </div>

        <img
          src="/logo.jpg"
          alt="Bounty Hunter"
          className="hidden h-14 w-14 rounded-2xl object-cover ring-1 ring-white/10 md:block"
        />
      </div>

      {/* Hero card */}
      <section className="grouped p-5">
        <div className="flex items-center gap-4">
          <div
            className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
            aria-label="Day 1 of 7 in Week 1"
          >
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="var(--surface-2)"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={163.36}
                strokeDashoffset={163.36 * (6 / 7)}
              />
            </svg>
            <span className="absolute text-[13px] font-semibold tabular">1/7</span>
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-[20px] font-semibold leading-[26px]">
              {t.today.emptyTitle}
            </h2>
            <p className="mt-1 text-[14px] text-[var(--label-2)]">
              {t.today.emptySubtitle}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link href="/settings" className="btn-primary flex-1">
            {t.today.setupProfileBtn}
          </Link>
          <Link href="/login" className="btn-secondary">
            {t.auth.signInBtn}
          </Link>
        </div>
      </section>

      {/* System status grouped list */}
      <section aria-label="Foundation status">
        <h3 className="mb-2 px-1 text-[13px] font-medium text-[var(--label-2)]">
          Foundation status
        </h3>
        <div className="grouped">
          <div className="grouped-row">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={20} className="text-[var(--positive)]" />
              <span className="text-[16px]">Roadmap seed</span>
            </div>
            <span className="text-[14px] text-[var(--label-2)] tabular">
              140 days · 20 weeks
            </span>
          </div>

          <div className="grouped-row">
            <div className="flex items-center gap-3">
              {health.data ? (
                <CheckCircle2 size={20} className="text-[var(--positive)]" />
              ) : (
                <Clock size={20} className="text-[var(--caution)]" />
              )}
              <span className="text-[16px]">API service</span>
            </div>
            <span className="text-[14px] text-[var(--label-2)]">
              {!apiConfigured
                ? "Env pending"
                : health.isLoading
                  ? t.today.apiWaking
                  : health.data
                    ? t.today.apiOnline
                    : t.today.apiWaking}
            </span>
          </div>

          <Link href="/settings" className="grouped-row hover:bg-[var(--surface-2)]/60">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-[var(--accent)]" />
              <span className="text-[16px]">Default risk rules</span>
            </div>
            <div className="flex items-center gap-1.5 text-[14px] text-[var(--label-2)] tabular">
              <span>1% / 2% / 5%</span>
              <ChevronRight size={16} />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}

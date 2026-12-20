"use client";

import { AlertTriangle, Lock, Plus, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAppLocale } from "@/components/providers";

interface StrategyVersion {
  id: string;
  version: string;
  rules: string[];
  status: "draft" | "frozen";
  reason: string;
  oosTested: boolean;
  oosSummary: string;
  createdAt: string;
}

const PLAN_KEY = "bh-strategy-versions-v1";

const DEFAULT_RULES = [
  "Pair: EURUSD, GBPUSD",
  "Session: London / NY Killzone",
  "Risk: 1% per trade (max 2%)",
  "Minimum RR: 1:2",
  "No trade 30m before/after Red Folder news",
].join("\n");

export default function PlanPage() {
  const { locale } = useAppLocale();
  const [versions, setVersions] = useState<StrategyVersion[]>([]);
  const [rulesText, setRulesText] = useState(DEFAULT_RULES);
  const [reason, setReason] = useState("");
  const [oosSummary, setOosSummary] = useState("");
  const [oosTested, setOosTested] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLAN_KEY);
      if (raw) {
        const list = JSON.parse(raw) as StrategyVersion[];
        setVersions(list);
        if (list[0]) setRulesText(list[0].rules.join("\n"));
      }
    } catch {
      // ignore
    }
  }, []);

  const latest = versions[0];
  const isFrozen = latest?.status === "frozen";

  const currentLines = rulesText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const changedRulesCount = latest
    ? currentLines.filter((l) => !latest.rules.includes(l)).length +
      latest.rules.filter((l) => !currentLines.includes(l)).length
    : 0;

  function saveNewVersion(e: FormEvent, freeze = false) {
    e.preventDefault();
    if (versions.length > 0 && !reason.trim()) return;

    const nextVer = freeze
      ? "v1.0"
      : isFrozen
        ? `v1.${versions.filter((v) => v.version.startsWith("v1.")).length}`
        : `v0.${versions.length + 1}`;

    const entry: StrategyVersion = {
      id: crypto.randomUUID(),
      version: nextVer,
      rules: currentLines,
      status: freeze ? "frozen" : "draft",
      reason: reason.trim() || "Initial Trading Plan draft",
      oosTested,
      oosSummary: oosSummary.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...versions];
    setVersions(next);
    localStorage.setItem(PLAN_KEY, JSON.stringify(next));
    setReason("");
    setOosSummary("");
    setOosTested(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "Strategy Plan ও Overfitting রক্ষী" : "Plan & Overfitting Guard"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "Day 123–125: একবারে একটাই নিয়ম পরিবর্তন, প্রমাণ ছাড়া পরিবর্তন নয়।"
            : "Day 123–125: One rule change at a time. Freeze v1.0 when ready."}
        </p>
      </div>

      {isFrozen && (
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-[14px] text-[var(--accent)]">
          <Lock size={18} />
          <span>
            {locale === "bn"
              ? `${latest.version} ফ্রিজ করা আছে। এখন নিয়ম বদলাতে হলে প্রমাণ ও কারণ বাধ্যতামূলক।`
              : `${latest.version} is frozen. Changes require documented evidence and reason.`}
          </span>
        </div>
      )}

      {changedRulesCount > 2 && latest && (
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
          <AlertTriangle size={18} />
          <span>
            {locale === "bn"
              ? `সতর্কতা: একসাথে ${Math.ceil(changedRulesCount / 2)}টি নিয়ম বদলেছে। কোনটা কাজ করল বোঝা যাবে না (Overfitting ঝুঁকি)।`
              : `Warning: multiple rules changed at once. Hard to tell what worked (overfitting risk).`}
          </span>
        </div>
      )}

      <form onSubmit={(e) => saveNewVersion(e, false)} className="grouped space-y-4 p-5">
        <div>
          <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
            {locale === "bn" ? "Strategy নিয়ম (প্রতি লাইনে একটি নিয়ম)" : "Strategy rules (one per line)"}
          </label>
          <textarea
            rows={6}
            value={rulesText}
            onChange={(e) => setRulesText(e.target.value)}
            className="textarea-field text-[14px]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
            {locale === "bn"
              ? "পরিবর্তনের কারণ ও প্রমাণ (বাধ্যতামূলক)"
              : "Reason & backtest evidence (required for new versions)"}
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              locale === "bn"
                ? "যেমন: London session-এ expectancy বেশি, তাই Asian বাদ..."
                : "e.g., Leak analysis showed London outperformed Asian..."
            }
            className="input-field h-10 text-[14px]"
            required={versions.length > 0}
          />
        </div>

        <div className="rounded-xl border border-[var(--separator)] bg-[var(--surface-2)]/60 p-3.5">
          <label className="flex items-center gap-2.5 text-[14px]">
            <input
              type="checkbox"
              checked={oosTested}
              onChange={(e) => setOosTested(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              {locale === "bn"
                ? "অন্য pair বা সময়ে ৫০ ট্রেডে Out-of-sample পরীক্ষা করেছি"
                : "Tested out-of-sample on 50 trades (different pair/period)"}
            </span>
          </label>
          {oosTested && (
            <input
              type="text"
              value={oosSummary}
              onChange={(e) => setOosSummary(e.target.value)}
              placeholder="e.g., GBPUSD 50 trades: +8.4R, WR 44%"
              className="input-field mt-2 h-9 text-[13px]"
            />
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">
            <Plus size={16} />
            <span>
              {locale === "bn" ? "নতুন ভার্সন সংরক্ষণ করো" : "Save new version"}
            </span>
          </button>

          {!isFrozen && (
            <button
              type="button"
              onClick={(e) => saveNewVersion(e as unknown as FormEvent, true)}
              className="btn-secondary"
            >
              <Lock size={15} />
              <span>{locale === "bn" ? "Plan v1.0 ফ্রিজ করো" : "Freeze Plan v1.0"}</span>
            </button>
          )}
        </div>
      </form>

      {/* Version history */}
      {versions.length > 0 && (
        <div className="grouped">
          <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
            {locale === "bn" ? "ভার্সন ইতিহাস" : "Version History"}
          </div>
          {versions.map((v) => (
            <div key={v.id} className="grouped-row flex-col items-start gap-1">
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold tabular">{v.version}</span>
                  {v.status === "frozen" && (
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                      <Lock size={10} /> FROZEN
                    </span>
                  )}
                  {v.oosTested && (
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--positive-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--positive)]">
                      <ShieldCheck size={10} /> OOS 50+
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-[var(--label-3)] tabular">
                  {v.createdAt.slice(0, 10)}
                </span>
              </div>
              <p className="text-[13px] text-[var(--label-2)]">{v.reason}</p>
              {v.oosSummary && (
                <p className="text-[12px] text-[var(--positive)]">{v.oosSummary}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

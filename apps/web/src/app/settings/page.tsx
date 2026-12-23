"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getDictionary } from "@bounty/shared";
import {
  DEFAULT_LOSS_PLAN,
  loadProfileSettings,
  saveProfileSettings,
} from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

export default function SettingsPage() {
  const { locale } = useAppLocale();
  const t = getDictionary(locale);

  const [displayName, setDisplayName] = useState("Ridoy");
  const [startDate, setStartDate] = useState("2026-12-20");
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [balanceDemo, setBalanceDemo] = useState("1000");
  const [riskPct, setRiskPct] = useState("1");
  const [dailyLossLimit, setDailyLossLimit] = useState("2");
  const [weeklyLossLimit, setWeeklyLossLimit] = useState("5");
  const [cooldownMinutes, setCooldownMinutes] = useState("60");
  const [consecutiveLossPlan, setConsecutiveLossPlan] = useState(DEFAULT_LOSS_PLAN);
  const [accent, setAccent] = useState("#2997ff");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const ACCENTS = [
    { name: "Apple Blue", color: "#2997ff" },
    { name: "Titanium", color: "#a1a1aa" },
    { name: "Indigo", color: "#5e5ce6" },
    { name: "Amber", color: "#ff9f0a" },
    { name: "Emerald", color: "#30d158" },
  ];

  // Fix: load persisted settings & accent on mount so refresh never wipes values
  useEffect(() => {
    const s = loadProfileSettings();
    setDisplayName(s.displayName);
    setStartDate(s.startDate);
    setTimezone(s.timezone);
    setBalanceDemo(String(s.balanceDemo));
    setRiskPct(String(s.riskPct));
    setDailyLossLimit(String(s.dailyLossLimit));
    setWeeklyLossLimit(String(s.weeklyLossLimit));
    setCooldownMinutes(String(s.cooldownMinutes));
    setConsecutiveLossPlan(s.consecutiveLossPlan || DEFAULT_LOSS_PLAN);

    try {
      const savedAccent = localStorage.getItem("bh-accent");
      if (savedAccent) setAccent(savedAccent);
    } catch {
      // ignore
    }
  }, []);

  function pickAccent(color: string) {
    setAccent(color);
    document.documentElement.style.setProperty("--accent", color);
    document.documentElement.style.setProperty("--accent-soft", `${color}2b`);
    try {
      localStorage.setItem("bh-accent", color);
    } catch {
      // ignore
    }
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      saveProfileSettings({
        displayName: displayName.trim() || "Trader",
        startDate,
        timezone: timezone.trim() || "Asia/Dhaka",
        balanceDemo: Math.max(1, Number(balanceDemo) || 1000),
        riskPct: Math.min(5, Math.max(0.1, Number(riskPct) || 1)),
        dailyLossLimit: Math.max(0.5, Number(dailyLossLimit) || 2),
        weeklyLossLimit: Math.max(1, Number(weeklyLossLimit) || 5),
        cooldownMinutes: Math.max(5, Number(cooldownMinutes) || 60),
        consecutiveLossPlan,
      });
      setSavedMsg(t.settings.savedToast);
      setTimeout(() => setSavedMsg(null), 3000);
    } catch {
      setSavedMsg(t.common.errorGeneric);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-bold leading-[34px] tracking-tight">
          {t.settings.title}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {t.settings.riskRuleNote}
        </p>
      </div>

      <div className="grouped p-5">
        <div className="mb-3 text-[13px] font-medium text-[var(--label-2)]">
          {locale === "bn" ? "থিমের অ্যাকসেন্ট কালার" : "Theme accent color"}
        </div>
        <div className="flex flex-wrap gap-2">
          {ACCENTS.map((item) => (
            <button
              key={item.color}
              type="button"
              onClick={() => pickAccent(item.color)}
              className="no-focus-ring flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-3.5 py-2 text-[13px] font-medium transition hover:bg-white/[0.1]"
              style={
                accent === item.color
                  ? { boxShadow: `0 0 0 2px ${item.color}` }
                  : undefined
              }
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ background: item.color }}
              />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grouped space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
              {t.settings.displayName}
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.startDate}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field tabular"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.timezone}
              </label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.balanceDemo}
              </label>
              <input
                type="number"
                step="0.01"
                value={balanceDemo}
                onChange={(e) => setBalanceDemo(e.target.value)}
                className="input-field tabular"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.riskPct}
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="input-field tabular"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.dailyLossLimit}
              </label>
              <input
                type="number"
                step="0.5"
                value={dailyLossLimit}
                onChange={(e) => setDailyLossLimit(e.target.value)}
                className="input-field tabular"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.weeklyLossLimit}
              </label>
              <input
                type="number"
                step="0.5"
                value={weeklyLossLimit}
                onChange={(e) => setWeeklyLossLimit(e.target.value)}
                className="input-field tabular"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                {t.settings.cooldownMinutes}
              </label>
              <input
                type="number"
                step="5"
                min="5"
                value={cooldownMinutes}
                onChange={(e) => setCooldownMinutes(e.target.value)}
                className="input-field tabular"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
              {locale === "bn"
                ? "টানা ৩ হারের পর তোমার পরিকল্পনা"
                : "3-consecutive-loss recovery plan"}
            </label>
            <textarea
              rows={3}
              value={consecutiveLossPlan}
              onChange={(e) => setConsecutiveLossPlan(e.target.value)}
              className="textarea-field text-[14px]"
            />
          </div>
        </div>

        {savedMsg && (
          <div className="rounded-2xl bg-[var(--positive-soft)] px-4 py-3 text-[14px] text-[var(--positive)]">
            {savedMsg}
          </div>
        )}

        <button type="submit" className="btn-primary w-full sm:w-auto">
          {t.settings.saveBtn}
        </button>
      </form>
    </div>
  );
}

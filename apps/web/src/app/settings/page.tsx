"use client";

import { useState, type FormEvent } from "react";
import {
  DEFAULT_START_DATE,
  DEFAULT_TIMEZONE,
  getDictionary,
} from "@bounty/shared";
import { useAppLocale } from "@/components/providers";

export default function SettingsPage() {
  const { locale } = useAppLocale();
  const t = getDictionary(locale);

  const [displayName, setDisplayName] = useState("Ridoy");
  const [startDate, setStartDate] = useState(DEFAULT_START_DATE);
  const [timezone, setTimezone] = useState(DEFAULT_TIMEZONE);
  const [balanceDemo, setBalanceDemo] = useState("1000");
  const [riskPct, setRiskPct] = useState("1");
  const [dailyLossLimit, setDailyLossLimit] = useState("2");
  const [weeklyLossLimit, setWeeklyLossLimit] = useState("5");
  const [cooldownMinutes, setCooldownMinutes] = useState("60");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      localStorage.setItem(
        "bh-profile-draft",
        JSON.stringify({
          displayName,
          startDate,
          timezone,
          balanceDemo: Number(balanceDemo),
          riskPct: Number(riskPct),
          dailyLossLimit: Number(dailyLossLimit),
          weeklyLossLimit: Number(weeklyLossLimit),
          cooldownMinutes: Number(cooldownMinutes),
        }),
      );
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
                value={cooldownMinutes}
                onChange={(e) => setCooldownMinutes(e.target.value)}
                className="input-field tabular"
              />
            </div>
          </div>
        </div>

        {savedMsg && (
          <div className="rounded-xl bg-[var(--positive-soft)] px-4 py-3 text-[14px] text-[var(--positive)]">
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

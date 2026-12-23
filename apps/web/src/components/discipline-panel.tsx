"use client";

import { AlertTriangle, CheckCircle2, Clock, PauseCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getLossLimitStatus,
  getTodayIso,
  hasThreeConsecutiveLosses,
  loadDailyLogs,
  loadLossProtocol,
  loadProfileSettings,
  loadTrades,
  saveDailyLogs,
  saveLossProtocol,
  type DailyLogEntry,
  type DailyOutcome,
  type LossProtocolState,
} from "@/lib/local-store";
import { useAppLocale } from "./providers";

export function DisciplinePanel() {
  const { locale } = useAppLocale();
  const today = getTodayIso();

  const [logs, setLogs] = useState<Record<string, DailyLogEntry>>({});
  const [note, setNote] = useState("");
  const [dailyRatio, setDailyRatio] = useState(0);
  const [weeklyRatio, setWeeklyRatio] = useState(0);
  const [dailyLocked, setDailyLocked] = useState(false);
  const [weeklyLocked, setWeeklyLocked] = useState(false);
  const [protocol, setProtocol] = useState<LossProtocolState>({
    cooldownUntil: null,
    reflection: "",
    triggeredAt: null,
  });
  const [planText, setPlanText] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [remainingMin, setRemainingMin] = useState(0);

  useEffect(() => {
    const loadedLogs = loadDailyLogs();
    setLogs(loadedLogs);
    setNote(loadedLogs[today]?.note ?? "");

    const settings = loadProfileSettings();
    setPlanText(settings.consecutiveLossPlan);
    const trades = loadTrades();
    const limit = getLossLimitStatus(trades, settings);
    setDailyRatio(limit.dailyRatio);
    setWeeklyRatio(limit.weeklyRatio);
    setDailyLocked(limit.dailyLocked);
    setWeeklyLocked(limit.weeklyLocked);

    let proto = loadLossProtocol();
    // Clear expired cooldown so future 3-loss streaks can trigger properly
    if (proto.cooldownUntil && new Date(proto.cooldownUntil).getTime() <= Date.now()) {
      proto = { cooldownUntil: null, reflection: proto.reflection, triggeredAt: null };
      saveLossProtocol(proto);
    }
    if (!proto.cooldownUntil && hasThreeConsecutiveLosses(trades)) {
      const until = new Date(Date.now() + settings.cooldownMinutes * 60_000).toISOString();
      proto = {
        cooldownUntil: until,
        reflection: proto.reflection,
        triggeredAt: new Date().toISOString(),
      };
      saveLossProtocol(proto);
      setSheetOpen(true);
    }
    setProtocol(proto);
  }, [today]);

  useEffect(() => {
    if (!protocol.cooldownUntil) {
      setRemainingMin(0);
      return;
    }
    const tick = () => {
      const diff = new Date(protocol.cooldownUntil ?? "").getTime() - Date.now();
      if (diff <= 0) {
        setRemainingMin(0);
        const cleared = { ...protocol, cooldownUntil: null, triggeredAt: null };
        saveLossProtocol(cleared);
        setProtocol(cleared);
      } else {
        setRemainingMin(Math.ceil(diff / 60_000));
      }
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [protocol.cooldownUntil]);

  const currentOutcome = logs[today]?.outcome;

  function setOutcome(outcome: DailyOutcome) {
    const next = {
      ...logs,
      [today]: { date: today, outcome, note },
    };
    setLogs(next);
    saveDailyLogs(next);
  }

  function saveReflection() {
    const next = { ...protocol, reflection: protocol.reflection };
    saveLossProtocol(next);
    setSheetOpen(false);
  }

  return (
    <div className="space-y-4">
      {/* 3.4 Daily / Weekly Loss Limit Banner */}
      {(dailyLocked || weeklyLocked) ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-4 py-3.5 text-[14px] text-[var(--negative)]">
          <PauseCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <div className="font-semibold">
              {dailyLocked
                ? locale === "bn"
                  ? "আজ বন্ধ — Daily Loss Limit ছুঁয়েছ"
                  : "Closed for today — Daily loss limit reached"
                : locale === "bn"
                  ? "সাপ্তাহিক Loss Limit ছুঁয়েছ"
                  : "Weekly loss limit reached"}
            </div>
            <p className="mt-0.5 text-[13px] opacity-90">
              {locale === "bn"
                ? "সীমায় পৌঁছালে সেদিনের মতো চার্ট বন্ধ। বিশ্রাম নাও, আগামীকাল নতুনভাবে শুরু করো।"
                : "Step away when your limit is hit. Come back calm tomorrow."}
            </p>
          </div>
        </div>
      ) : dailyRatio >= 0.5 ? (
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
          <AlertTriangle size={18} className="shrink-0" />
          <span>
            {locale === "bn"
              ? `আজকের loss limit-এর ${Math.round(dailyRatio * 100)}% খরচ হয়েছে।`
              : `${Math.round(dailyRatio * 100)}% of today's loss limit used.`}
          </span>
        </div>
      ) : weeklyRatio >= 0.5 ? (
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
          <AlertTriangle size={18} className="shrink-0" />
          <span>
            {locale === "bn"
              ? `সাপ্তাহিক loss limit-এর ${Math.round(weeklyRatio * 100)}% খরচ হয়েছে।`
              : `${Math.round(weeklyRatio * 100)}% of weekly loss limit used.`}
          </span>
        </div>
      ) : null}

      {/* 3.5 Active Cooldown Pill */}
      {protocol.cooldownUntil && remainingMin > 0 && (
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex w-full items-center justify-between rounded-2xl border border-[var(--caution)]/40 bg-[var(--caution-soft)] px-4 py-3 text-left text-[14px] text-[var(--caution)]"
        >
          <span className="flex items-center gap-2 font-medium">
            <Clock size={17} />
            {locale === "bn"
              ? `টানা ৩ হারের বিরতি চলছে (${remainingMin} মিনিট বাকি)`
              : `3-loss cooldown active (${remainingMin}m left)`}
          </span>
          <span className="text-[12px] font-semibold underline">
            {locale === "bn" ? "পরিকল্পনা দেখো" : "View plan"}
          </span>
        </button>
      )}

      {/* 3.3 Zero-Trade Successful Day Check-in */}
      <section className="grouped p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-semibold">
            {locale === "bn" ? "আজকের check-in" : "End-of-day check-in"}
          </h3>
          {currentOutcome === "no_setup" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--positive-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--positive)]">
              <CheckCircle2 size={12} />
              {locale === "bn" ? "শূন্য-ট্রেডের সফল দিন" : "Zero-trade win day"}
            </span>
          )}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {(
            [
              {
                id: "traded",
                bn: "ট্রেড নিয়েছি",
                en: "Took a trade",
              },
              {
                id: "no_setup",
                bn: "Setup ছিল না, তাই নিইনি",
                en: "No setup — stayed flat",
              },
              {
                id: "no_look",
                bn: "আজ বাজার দেখিনি",
                en: "Didn't check market",
              },
            ] as const
          ).map((opt) => {
            const active = currentOutcome === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOutcome(opt.id)}
                className={`rounded-xl border px-3 py-2.5 text-[13px] font-medium transition ${
                  active
                    ? opt.id === "no_setup"
                      ? "border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)]"
                      : "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label-2)]"
                }`}
              >
                {locale === "bn" ? opt.bn : opt.en}
              </button>
            );
          })}
        </div>

        {currentOutcome === "no_setup" && (
          <p className="mt-2.5 text-[13px] text-[var(--label-2)]">
            {locale === "bn"
              ? "আজ setup ছিল না। নিয়ম মেনে বসে থাকাও একটা সিদ্ধান্ত।"
              : "No setup today. Waiting patiently by your rules is a valid decision."}
          </p>
        )}

        <input
          type="text"
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (currentOutcome) {
              const next = {
                ...logs,
                [today]: { date: today, outcome: currentOutcome, note: e.target.value },
              };
              setLogs(next);
              saveDailyLogs(next);
            }
          }}
          placeholder={
            locale === "bn" ? "ঐচ্ছিক নোট (কোন শর্ত মেলেনি)..." : "Optional note..."
          }
          className="input-field mt-3 h-10 text-[14px]"
        />
      </section>

      {/* 3.5 Full-screen Cooldown Protocol Sheet */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-[24px] border border-[var(--separator)] bg-[var(--surface)] p-6">
            <div className="flex items-start justify-between">
              <h2 className="text-[22px] font-bold">
                {locale === "bn"
                  ? "টানা ৩ হার হয়েছে। এখন বিরতি।"
                  : "3 consecutive losses. Take a break."}
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="rounded-full bg-[var(--surface-2)] p-2 text-[var(--label-2)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-[var(--caution-soft)] px-4 py-3 text-center text-[20px] font-bold tabular text-[var(--caution)]">
              {remainingMin} min cooldown
            </div>

            <div className="mt-4 rounded-xl bg-[var(--surface-2)] p-4">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--label-3)]">
                {locale === "bn" ? "তোমার আগে থেকে লেখা পরিকল্পনা" : "Your pre-written plan"}
              </div>
              <p className="mt-2 whitespace-pre-line text-[14px] text-[var(--label)]">
                {planText}
              </p>
            </div>

            <textarea
              rows={3}
              value={protocol.reflection}
              onChange={(e) =>
                setProtocol({ ...protocol, reflection: e.target.value })
              }
              placeholder={
                locale === "bn" ? "কী ঘটেছে সংক্ষেপে লেখো..." : "Write what happened..."
              }
              className="textarea-field mt-4 text-[14px]"
            />

            <button
              type="button"
              onClick={saveReflection}
              className="btn-primary mt-4 w-full"
            >
              {locale === "bn" ? "সংরক্ষণ করে বিরতি নাও" : "Save & step away"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

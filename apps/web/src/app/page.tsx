"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Lock,
  Map,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import roadmapData from "@/data/roadmap.json";
import {
  getPhaseColor,
  isWeekUnlocked,
  loadTrackerState,
  loadTrades,
  saveTrackerState,
  type RoadmapDay,
  type RoadmapWeek,
  type TrackerState,
} from "@/lib/local-store";
import { DisciplinePanel } from "@/components/discipline-panel";
import { SessionClock } from "@/components/session-clock";
import { useAppLocale } from "@/components/providers";

const weeks = roadmapData.weeks as RoadmapWeek[];
const days = roadmapData.days as RoadmapDay[];

export default function TodayPage() {
  const { locale } = useAppLocale();
  const [tracker, setTracker] = useState<TrackerState>(() => loadTrackerState());
  const [tradeCount, setTradeCount] = useState(0);
  const [ruleScore, setRuleScore] = useState<number | null>(null);
  const [activeDayNo, setActiveDayNo] = useState(1);

  useEffect(() => {
    const loaded = loadTrackerState();
    setTracker(loaded);
    const trades = loadTrades();
    setTradeCount(trades.length);
    if (trades.length > 0) {
      const followed = trades.filter((t) => t.followed_rules).length;
      setRuleScore(Math.round((followed / trades.length) * 100));
    }
    // Find first incomplete unlocked day
    const firstOpen = days.find(
      (d) => isWeekUnlocked(d.week_no, loaded.checkpoints) && !loaded.days[d.day_no]?.done,
    );
    if (firstOpen) setActiveDayNo(firstOpen.day_no);
  }, []);

  const currentDay = useMemo(
    () => days.find((d) => d.day_no === activeDayNo) ?? days[0]!,
    [activeDayNo],
  );
  const currentWeek = useMemo(
    () => weeks.find((w) => w.week_no === currentDay.week_no) ?? weeks[0]!,
    [currentDay],
  );
  const weekUnlocked = isWeekUnlocked(currentDay.week_no, tracker.checkpoints);
  const dayEntry = tracker.days[currentDay.day_no] ?? { done: false, note: "" };

  const completedDaysCount = useMemo(
    () => Object.values(tracker.days).filter((d) => d.done).length,
    [tracker.days],
  );

  const weekDays = useMemo(
    () => days.filter((d) => d.week_no === currentDay.week_no),
    [currentDay.week_no],
  );
  const weekDoneCount = weekDays.filter((d) => tracker.days[d.day_no]?.done).length;

  function updateTracker(next: TrackerState) {
    setTracker(next);
    saveTrackerState(next);
  }

  function toggleDayDone() {
    if (!weekUnlocked) return;
    const nextDone = !dayEntry.done;
    updateTracker({
      ...tracker,
      days: {
        ...tracker.days,
        [currentDay.day_no]: {
          ...dayEntry,
          done: nextDone,
          done_at: nextDone ? new Date().toISOString() : undefined,
        },
      },
    });
  }

  function updateNote(note: string) {
    updateTracker({
      ...tracker,
      days: {
        ...tracker.days,
        [currentDay.day_no]: { ...dayEntry, note },
      },
    });
  }

  function shiftDay(delta: number) {
    updateTracker({
      ...tracker,
      dayShift: tracker.dayShift + delta,
    });
  }

  const scheduledDate = useMemo(() => {
    const base = new Date(`${tracker.startDate}T00:00:00`);
    base.setDate(base.getDate() + (currentDay.day_no - 1) + tracker.dayShift);
    return base.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [tracker.startDate, tracker.dayShift, currentDay.day_no]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold"
            style={{
              background: `${getPhaseColor(currentWeek.phase)}22`,
              color: getPhaseColor(currentWeek.phase),
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: getPhaseColor(currentWeek.phase) }}
            />
            {currentWeek.phase} · Week {currentWeek.week_no}
          </span>
          <h1 className="mt-2 text-[32px] font-bold leading-[38px] tracking-tight md:text-[36px]">
            {locale === "bn" ? "আজকের পাঠ" : "Today"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)] tabular">
            Day {currentDay.day_no} of 140 · {scheduledDate}
            {tracker.dayShift !== 0 && (
              <span className="ml-2 text-[var(--caution)]">
                (shift {tracker.dayShift > 0 ? `+${tracker.dayShift}` : tracker.dayShift}d)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/journal?new=1" className="btn-primary">
            <Plus size={16} />
            <span>{locale === "bn" ? "নতুন ট্রেড" : "New trade"}</span>
          </Link>
        </div>
      </div>

      {/* SuperMoc-inspired top stat strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">
            {locale === "bn" ? "সম্পন্ন দিন" : "Days Done"}
          </div>
          <div className="mt-1 text-[26px] font-bold tabular">
            {completedDaysCount}
            <span className="text-[14px] font-normal text-[var(--label-3)]">/140</span>
          </div>
        </div>
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">
            {locale === "bn" ? "চলতি সপ্তাহ" : "Week Progress"}
          </div>
          <div className="mt-1 text-[26px] font-bold tabular">
            {weekDoneCount}
            <span className="text-[14px] font-normal text-[var(--label-3)]">/7</span>
          </div>
        </div>
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">
            {locale === "bn" ? "জার্নাল ট্রেড" : "Journal Trades"}
          </div>
          <div className="mt-1 text-[26px] font-bold tabular">{tradeCount}</div>
        </div>
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">
            {locale === "bn" ? "নিয়ম মানা" : "Rules Followed"}
          </div>
          <div className="mt-1 text-[26px] font-bold tabular">
            {ruleScore !== null ? `${ruleScore}%` : "—"}
          </div>
        </div>
      </div>

      {/* Lesson Hero Card */}
      <section className="grouped p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--label-2)] tabular">
              <span>Day {currentDay.day_no}</span>
              {currentDay.is_review && (
                <span className="rounded-md bg-[var(--caution-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--caution)]">
                  Review Day
                </span>
              )}
            </div>
            <h2 className="mt-1 text-[22px] font-bold leading-[28px]">
              {currentDay.title}
            </h2>
            <p className="mt-2 text-[15px] text-[var(--label-2)]">
              {currentDay.body}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={activeDayNo <= 1}
              onClick={() => setActiveDayNo((d) => Math.max(1, d - 1))}
              aria-label="Previous day"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label)] transition hover:bg-white/10 disabled:opacity-35"
            >
              <ArrowLeft size={17} />
            </button>
            <button
              type="button"
              disabled={activeDayNo >= 140}
              onClick={() => setActiveDayNo((d) => Math.min(140, d + 1))}
              aria-label="Next day"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label)] transition hover:bg-white/10 disabled:opacity-35"
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {!weekUnlocked && (
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-[var(--caution-soft)] px-4 py-3 text-[14px] text-[var(--caution)]">
            <Lock size={18} className="shrink-0" />
            <span>
              {locale === "bn"
                ? `Week ${currentDay.week_no} লক আছে। আগে Week ${currentDay.week_no - 1}-এর checkpoint পাস করো।`
                : `Week ${currentDay.week_no} is locked. Pass Week ${currentDay.week_no - 1} checkpoint first.`}
            </span>
          </div>
        )}

        <div className="mt-5 rounded-xl bg-[var(--surface-2)] p-4">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--label-3)]">
            {locale === "bn" ? "আজকের অনুশীলন" : "Practice"}
          </div>
          <p className="mt-1.5 text-[15px] text-[var(--label)]">
            {currentDay.exercise}
          </p>
          <p className="mt-2 text-[12px] text-[var(--label-3)]">
            {locale === "bn"
              ? "রুটিন: ৩০ মি পড়া · ৬০–৯০ মি practice · ১৫ মি journal"
              : "Routine: 30m reading · 60–90m practice · 15m journal"}
          </p>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
            {locale === "bn" ? "নিজের নোট" : "Daily note"}
          </label>
          <textarea
            rows={3}
            value={dayEntry.note}
            onChange={(e) => updateNote(e.target.value)}
            placeholder={
              locale === "bn"
                ? "আজ যা শিখলে সংক্ষেপে লেখো..."
                : "Write key takeaways from today..."
            }
            className="textarea-field"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!weekUnlocked}
            onClick={toggleDayDone}
            className={dayEntry.done ? "btn-secondary" : "btn-primary"}
          >
            {dayEntry.done ? (
              <>
                <CheckCircle2 size={18} className="text-[var(--positive)]" />
                <span>{locale === "bn" ? "সম্পন্ন হয়েছে" : "Completed"}</span>
              </>
            ) : (
              <>
                <Circle size={18} />
                <span>{locale === "bn" ? "আজকের কাজ সম্পন্ন করো" : "Mark day done"}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[var(--label-3)]">
              {locale === "bn" ? "Day shift:" : "Day shift:"}
            </span>
            <button
              type="button"
              onClick={() => shiftDay(-1)}
              className="btn-secondary h-9 px-3 text-[13px] tabular"
            >
              -1d
            </button>
            <button
              type="button"
              onClick={() => shiftDay(1)}
              className="btn-secondary h-9 px-3 text-[13px] tabular"
            >
              +1d
            </button>
          </div>
        </div>
      </section>

      {/* Quick module links */}
      <DisciplinePanel />

      <SessionClock />

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/roadmap" className="grouped flex items-center justify-between p-4 transition hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Map size={20} className="text-[var(--accent)]" />
            <div>
              <div className="text-[15px] font-semibold">
                {locale === "bn" ? "২০ সপ্তাহের ম্যাপ" : "20-Week Roadmap"}
              </div>
              <div className="text-[13px] text-[var(--label-2)]">
                {locale === "bn" ? "Checkpoint ও week lock অবস্থা" : "Checkpoints & week locks"}
              </div>
            </div>
          </div>
          <ArrowRight size={16} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/tools" className="grouped flex items-center justify-between p-4 transition hover:bg-[var(--surface-2)]/60">
          <div>
            <div className="text-[15px] font-semibold">
              {locale === "bn" ? "অটো ক্যালকুলেটর" : "Risk Calculators"}
            </div>
            <div className="text-[13px] text-[var(--label-2)]">
              {locale === "bn" ? "Position size, Margin, RR, Expectancy" : "Position size, Margin, RR, Expectancy"}
            </div>
          </div>
          <ArrowRight size={16} className="text-[var(--label-3)]" />
        </Link>
      </div>
    </div>
  );
}

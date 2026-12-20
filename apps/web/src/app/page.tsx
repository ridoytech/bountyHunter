"use client";

import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Flame,
  Lock,
  Map,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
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
  const [totalR, setTotalR] = useState<number>(0);
  const [activeDayNo, setActiveDayNo] = useState(1);

  useEffect(() => {
    const loaded = loadTrackerState();
    setTracker(loaded);
    const trades = loadTrades();
    setTradeCount(trades.length);
    if (trades.length > 0) {
      const followed = trades.filter((t) => t.followed_rules).length;
      setRuleScore(Math.round((followed / trades.length) * 100));
      setTotalR(trades.reduce((s, t) => s + t.result_r, 0));
    }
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
  const phaseColor = getPhaseColor(currentWeek.phase);
  const weekUnlocked = isWeekUnlocked(currentDay.week_no, tracker.checkpoints);
  const dayEntry = tracker.days[currentDay.day_no] ?? { done: false, note: "" };

  const completedDaysCount = useMemo(
    () => Object.values(tracker.days).filter((d) => d.done).length,
    [tracker.days],
  );
  const overallPct = Math.round((completedDaysCount / 140) * 100);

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

  const circumference = 2 * Math.PI * 30;
  const ringOffset = circumference * (1 - Math.max(0.02, completedDaysCount / 140));

  const modules = [
    {
      href: "/roadmap",
      title: locale === "bn" ? "২০ সপ্তাহের ম্যাপ" : "20-Week Roadmap",
      sub: locale === "bn" ? "Checkpoint ও week lock" : "Checkpoints & locks",
      color: "#0a84ff",
      bg: "rgba(10, 132, 255, 0.14)",
      icon: Map,
    },
    {
      href: "/journal",
      title: locale === "bn" ? "ট্রেডিং জার্নাল" : "Trading Journal",
      sub: `${tradeCount} trades · ${totalR >= 0 ? `+${totalR.toFixed(1)}` : totalR.toFixed(1)}R`,
      color: "#30d158",
      bg: "rgba(48, 209, 88, 0.14)",
      icon: BookOpen,
    },
    {
      href: "/tools",
      title: locale === "bn" ? "অটো ক্যালকুলেটর" : "Risk Calculators",
      sub: "Lot · Margin · RR · Expectancy",
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.14)",
      icon: Wrench,
    },
    {
      href: "/insights",
      title: locale === "bn" ? "ব্যাকটেস্ট ও চার্ট" : "Insights & Charts",
      sub: "Equity · Monte Carlo · Heatmap",
      color: "#bf5af2",
      bg: "rgba(191, 90, 242, 0.14)",
      icon: BarChart3,
    },
    {
      href: "/calendar",
      title: locale === "bn" ? "নিউজ ক্যালেন্ডার" : "News Calendar",
      sub: "Red Folder · Weekly Outlook",
      color: "#ff453a",
      bg: "rgba(255, 69, 58, 0.14)",
      icon: Calendar,
    },
    {
      href: "/ai",
      title: locale === "bn" ? "AI বিশ্লেষণ (Groq)" : "AI Analysis (Groq)",
      sub: "Patterns · Rule checker",
      color: "#38bdf8",
      bg: "rgba(56, 189, 248, 0.14)",
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Rich Hero Header Banner */}
      <section
        className="relative overflow-hidden rounded-[22px] border p-5 md:p-6"
        style={{
          borderColor: `${phaseColor}38`,
          background: `radial-gradient(circle at top right, ${phaseColor}20, transparent 58%), radial-gradient(circle at bottom left, rgba(245, 158, 11, 0.08), transparent 55%), var(--surface)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {/* Progress Ring */}
            <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center">
              <svg className="h-[76px] w-[76px] -rotate-90" viewBox="0 0 76 76">
                <circle
                  cx="38"
                  cy="38"
                  r="30"
                  fill="none"
                  stroke="var(--surface-2)"
                  strokeWidth="6"
                />
                <circle
                  cx="38"
                  cy="38"
                  r="30"
                  fill="none"
                  stroke={phaseColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-[15px] font-bold tabular leading-none">
                  {overallPct}%
                </div>
                <div className="mt-0.5 text-[10px] text-[var(--label-3)] tabular">
                  {completedDaysCount}/140
                </div>
              </div>
            </div>

            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[12px] font-semibold"
                style={{
                  background: `${phaseColor}22`,
                  color: phaseColor,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: phaseColor }}
                />
                {currentWeek.phase} · Week {currentWeek.week_no}
              </span>
              <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-tight md:text-[32px]">
                {locale === "bn" ? "আজকের পাঠ" : "Today's Mission"}
              </h1>
              <p className="mt-0.5 text-[14px] text-[var(--label-2)] tabular">
                Day {currentDay.day_no} of 140 · {scheduledDate}
                {tracker.dayShift !== 0 && (
                  <span className="ml-2 font-medium text-[var(--caution)]">
                    (shift {tracker.dayShift > 0 ? `+${tracker.dayShift}` : tracker.dayShift}d)
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Bounty Hunter"
              className="hidden h-12 w-12 rounded-xl object-cover ring-1 ring-white/15 sm:block"
            />
            <Link href="/journal?new=1" className="btn-primary">
              <Plus size={16} />
              <span>{locale === "bn" ? "নতুন ট্রেড" : "New trade"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Color-coded Stat Cards (SuperMoc-inspired) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          className="grouped relative p-4"
          style={{ borderColor: "rgba(48, 209, 88, 0.24)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[var(--label-2)]">
              {locale === "bn" ? "সম্পন্ন দিন" : "Days Done"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#30d158]/15 text-[#30d158]">
              <Target size={16} />
            </span>
          </div>
          <div className="mt-2 text-[26px] font-bold tabular">
            {completedDaysCount}
            <span className="text-[14px] font-normal text-[var(--label-3)]">/140</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div
              className="h-full rounded-full bg-[#30d158]"
              style={{ width: `${Math.max(2, overallPct)}%` }}
            />
          </div>
        </div>

        <div
          className="grouped relative p-4"
          style={{ borderColor: "rgba(10, 132, 255, 0.24)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[var(--label-2)]">
              {locale === "bn" ? "চলতি সপ্তাহ" : "Week Progress"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0a84ff]/15 text-[#0a84ff]">
              <Flame size={16} />
            </span>
          </div>
          <div className="mt-2 text-[26px] font-bold tabular">
            {weekDoneCount}
            <span className="text-[14px] font-normal text-[var(--label-3)]">/7</span>
          </div>
          <div className="mt-2.5 flex gap-1">
            {weekDays.map((d) => {
              const done = tracker.days[d.day_no]?.done;
              return (
                <span
                  key={d.day_no}
                  className="h-1.5 flex-1 rounded-full"
                  style={{
                    background: done ? "#0a84ff" : "var(--surface-2)",
                  }}
                />
              );
            })}
          </div>
        </div>

        <div
          className="grouped relative p-4"
          style={{ borderColor: "rgba(191, 90, 242, 0.24)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[var(--label-2)]">
              {locale === "bn" ? "জার্নাল ট্রেড" : "Journal Trades"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#bf5af2]/15 text-[#bf5af2]">
              <BookOpen size={16} />
            </span>
          </div>
          <div className="mt-2 text-[26px] font-bold tabular">{tradeCount}</div>
          <div
            className="mt-1 text-[12px] font-medium tabular"
            style={{
              color:
                totalR > 0
                  ? "var(--positive)"
                  : totalR < 0
                    ? "var(--negative)"
                    : "var(--label-3)",
            }}
          >
            {totalR > 0 ? `+${totalR.toFixed(1)}R net` : `${totalR.toFixed(1)}R net`}
          </div>
        </div>

        <div
          className="grouped relative p-4"
          style={{
            borderColor:
              ruleScore !== null && ruleScore >= 90
                ? "rgba(48, 209, 88, 0.30)"
                : "rgba(245, 158, 11, 0.24)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[var(--label-2)]">
              {locale === "bn" ? "নিয়ম মানা" : "Rules Followed"}
            </span>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                background:
                  ruleScore !== null && ruleScore >= 90
                    ? "rgba(48, 209, 88, 0.15)"
                    : "rgba(245, 158, 11, 0.15)",
                color:
                  ruleScore !== null && ruleScore >= 90 ? "#30d158" : "#f59e0b",
              }}
            >
              <ShieldCheck size={16} />
            </span>
          </div>
          <div className="mt-2 text-[26px] font-bold tabular">
            {ruleScore !== null ? `${ruleScore}%` : "—"}
          </div>
          <div className="mt-1 text-[12px] text-[var(--label-3)]">
            Target: 90%+
          </div>
        </div>
      </div>

      {/* Lesson Hero Card with PDF-style Colored Day Badge */}
      <section className="grouped overflow-hidden">
        <div
          className="h-1.5 w-full"
          style={{ background: phaseColor }}
        />
        <div className="p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              {/* Solid Colored DAY badge matching user's PDF */}
              <div
                className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl text-white shadow-sm"
                style={{ background: phaseColor }}
              >
                <span className="text-[9px] font-bold uppercase tracking-wider opacity-85">
                  DAY
                </span>
                <span className="text-[20px] font-bold leading-none tabular">
                  {currentDay.day_no}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[var(--label-3)]">
                  <span>{currentWeek.title}</span>
                  {currentDay.is_review && (
                    <span className="rounded-md bg-[var(--caution-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--caution)]">
                      Review Day
                    </span>
                  )}
                </div>
                <h2 className="mt-1 text-[21px] font-bold leading-[28px]">
                  {currentDay.title}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--label-2)]">
                  {currentDay.body}
                </p>
              </div>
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

          {/* Emerald-tinted Practice Box */}
          <div className="mt-5 rounded-xl border border-[#30d158]/25 bg-[#30d158]/[0.06] p-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#30d158]/20 px-2 py-0.5 text-[11px] font-bold text-[#30d158]">
                {locale === "bn" ? "অনুশীলন" : "PRACTICE"}
              </span>
              <span className="text-[12px] text-[var(--label-3)]">
                {locale === "bn"
                  ? "৩০ মি পড়া · ৬০–৯০ মি practice · ১৫ মি journal"
                  : "30m reading · 60–90m practice · 15m journal"}
              </span>
            </div>
            <p className="mt-2 text-[15px] font-medium text-[var(--label)]">
              {currentDay.exercise}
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
              style={
                !dayEntry.done && weekUnlocked
                  ? { background: "#30d158", color: "#051b0c" }
                  : undefined
              }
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
              <span className="text-[12px] text-[var(--label-3)]">Day shift:</span>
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
        </div>
      </section>

      {/* Discipline Protection Panel */}
      <DisciplinePanel />

      {/* Session Clock */}
      <SessionClock />

      {/* Colorful Module Grid (SuperMoc-inspired) */}
      <section>
        <h3 className="mb-3 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--label-3)]">
          {locale === "bn" ? "ট্রেডিং মডিউল" : "Trading Modules"}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={m.href}
                className="grouped group flex items-center justify-between p-4 transition hover:-translate-y-0.5"
                style={{ borderColor: `${m.color}28` }}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: m.bg, color: m.color }}
                  >
                    <Icon size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--label)]">
                      {m.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[var(--label-2)] tabular">
                      {m.sub}
                    </div>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-[var(--label-3)] transition group-hover:translate-x-0.5 group-hover:text-[var(--label)]"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

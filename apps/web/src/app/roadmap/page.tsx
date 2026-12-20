"use client";

import { CheckCircle2, Lock, Unlock } from "lucide-react";
import { useEffect, useState } from "react";
import roadmapData from "@/data/roadmap.json";
import {
  getPhaseColor,
  isWeekUnlocked,
  loadTrackerState,
  saveTrackerState,
  type RoadmapDay,
  type RoadmapWeek,
  type TrackerState,
} from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

const weeks = roadmapData.weeks as RoadmapWeek[];
const days = roadmapData.days as RoadmapDay[];

export default function RoadmapPage() {
  const { locale } = useAppLocale();
  const [tracker, setTracker] = useState<TrackerState>(() => loadTrackerState());
  const [openWeek, setOpenWeek] = useState<number | null>(1);
  const [reviewDraft, setReviewDraft] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  useEffect(() => {
    setTracker(loadTrackerState());
  }, []);

  function persist(next: TrackerState) {
    setTracker(next);
    saveTrackerState(next);
  }

  function handleSelectWeek(weekNo: number) {
    if (openWeek === weekNo) {
      setOpenWeek(null);
      return;
    }
    setOpenWeek(weekNo);
    setReviewDraft(tracker.checkpoints[weekNo]?.review ?? "");
    setOverrideReason("");
  }

  function passCheckpoint(weekNo: number) {
    persist({
      ...tracker,
      checkpoints: {
        ...tracker.checkpoints,
        [weekNo]: {
          status: "passed",
          review: reviewDraft,
          passed_at: new Date().toISOString(),
        },
      },
    });
  }

  function skipCheckpoint(weekNo: number) {
    if (!overrideReason.trim()) return;
    persist({
      ...tracker,
      checkpoints: {
        ...tracker.checkpoints,
        [weekNo]: {
          status: "skipped",
          review: reviewDraft,
          reason: overrideReason.trim(),
          passed_at: new Date().toISOString(),
        },
      },
    });
    setOverrideReason("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "২০ সপ্তাহের রোডম্যাপ" : "20-Week Roadmap"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "আগের সপ্তাহের checkpoint পাস না করলে পরের সপ্তাহ লক থাকবে।"
            : "Week N+1 stays locked until Week N's checkpoint is passed."}
        </p>
      </div>

      <div className="space-y-3">
        {weeks.map((week) => {
          const unlocked = isWeekUnlocked(week.week_no, tracker.checkpoints);
          const cp = tracker.checkpoints[week.week_no];
          const wDays = days.filter((d) => d.week_no === week.week_no);
          const doneCount = wDays.filter((d) => tracker.days[d.day_no]?.done).length;
          const color = getPhaseColor(week.phase);
          const isOpen = openWeek === week.week_no;

          return (
            <div key={week.week_no} className="grouped">
              <button
                type="button"
                onClick={() => handleSelectWeek(week.week_no)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-[var(--surface-2)]/50"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold tabular"
                    style={{
                      background: unlocked ? `${color}22` : "var(--surface-2)",
                      color: unlocked ? color : "var(--label-3)",
                    }}
                  >
                    W{week.week_no}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold">
                        {week.title}
                      </span>
                      {cp?.status === "passed" && (
                        <CheckCircle2 size={15} className="text-[var(--positive)]" />
                      )}
                      {cp?.status === "skipped" && (
                        <span className="rounded bg-[var(--caution-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--caution)]">
                          skipped checkpoint
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[var(--label-2)] tabular">
                      {doneCount}/7 days · {week.phase}
                    </div>
                  </div>
                </div>

                {unlocked ? (
                  <Unlock size={16} className="text-[var(--label-3)]" />
                ) : (
                  <Lock size={16} className="text-[var(--label-3)]" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[var(--separator)] p-4">
                  <p className="text-[14px] text-[var(--label-2)]">
                    {week.checkpoint_text}
                  </p>

                  {!unlocked ? (
                    <div className="rounded-xl bg-[var(--caution-soft)] px-3.5 py-2.5 text-[13px] text-[var(--caution)]">
                      {locale === "bn"
                        ? `Pass Week ${week.week_no - 1} checkpoint to unlock.`
                        : `Pass Week ${week.week_no - 1} checkpoint to unlock.`}
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                          {locale === "bn"
                            ? "সাপ্তাহিক review: না দেখে ১০ লাইনে লেখো"
                            : "Weekly review: write 10 lines from memory"}
                        </label>
                        <textarea
                          rows={4}
                          value={reviewDraft}
                          onChange={(e) => setReviewDraft(e.target.value)}
                          className="textarea-field"
                          placeholder={
                            locale === "bn"
                              ? "এই সপ্তাহের মূল নিয়মগুলো নিজের ভাষায় লেখো..."
                              : "Summarize this week's rules in your own words..."
                          }
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => passCheckpoint(week.week_no)}
                          className="btn-primary"
                        >
                          <CheckCircle2 size={16} />
                          <span>
                            {locale === "bn"
                              ? "Checkpoint পাস করো"
                              : "Mark checkpoint passed"}
                          </span>
                        </button>
                      </div>

                      {cp?.status !== "passed" && (
                        <div className="rounded-xl border border-[var(--separator)] bg-[var(--surface-2)]/50 p-3">
                          <div className="text-[12px] text-[var(--label-2)]">
                            {locale === "bn"
                              ? "জোর করে পরের সপ্তাহ খুলতে চাইলে কারণ লেখো (লগ হবে):"
                              : "Override lock (requires reason, logged as skipped checkpoint):"}
                          </div>
                          <div className="mt-2 flex gap-2">
                            <input
                              type="text"
                              value={overrideReason}
                              onChange={(e) => setOverrideReason(e.target.value)}
                              placeholder={locale === "bn" ? "কারণ..." : "Reason..."}
                              className="input-field h-10 text-[14px]"
                            />
                            <button
                              type="button"
                              disabled={!overrideReason.trim()}
                              onClick={() => skipCheckpoint(week.week_no)}
                              className="btn-secondary h-10 shrink-0"
                            >
                              Override
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

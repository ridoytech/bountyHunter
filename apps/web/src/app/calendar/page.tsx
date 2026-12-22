"use client";

import { AlertTriangle, Calendar, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { CustomSelect } from "@/components/ui/custom-select";
import { useAppLocale } from "@/components/providers";

interface NewsEvent {
  id: string;
  date: string;
  time: string; // Asia/Dhaka HH:MM
  currency: string;
  title: string;
  impact: "high" | "medium" | "low";
}

const NEWS_KEY = "bh-news-events-v1";
const OUTLOOK_KEY = "bh-weekly-outlook-v1";

export default function CalendarPage() {
  const { locale } = useAppLocale();
  const [events, setEvents] = useState<NewsEvent[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("19:30");
  const [currency, setCurrency] = useState("USD");
  const [title, setTitle] = useState("");
  const [impact, setImpact] = useState<"high" | "medium" | "low">("high");

  // Weekly Outlook (Day 104)
  const [outlook, setOutlook] = useState("");
  const [outlookSaved, setOutlookSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NEWS_KEY);
      if (raw) setEvents(JSON.parse(raw) as NewsEvent[]);
      const out = localStorage.getItem(OUTLOOK_KEY);
      if (out) setOutlook(out);
    } catch {
      // ignore
    }
  }, []);

  function addEvent(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const item: NewsEvent = {
      id: crypto.randomUUID(),
      date,
      time,
      currency: currency.toUpperCase(),
      title: title.trim(),
      impact,
    };
    const next = [...events, item].sort((a, b) =>
      `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
    );
    setEvents(next);
    localStorage.setItem(NEWS_KEY, JSON.stringify(next));
    setTitle("");
  }

  function removeEvent(id: string) {
    const next = events.filter((ev) => ev.id !== id);
    setEvents(next);
    localStorage.setItem(NEWS_KEY, JSON.stringify(next));
  }

  function loadSampleNews() {
    const today = new Date().toISOString().slice(0, 10);
    const samples: NewsEvent[] = [
      { id: "s1", date: today, time: "19:30", currency: "USD", title: "Core CPI m/m", impact: "high" },
      { id: "s2", date: today, time: "21:00", currency: "USD", title: "FOMC Rate Decision", impact: "high" },
      { id: "s3", date: today, time: "13:00", currency: "GBP", title: "GDP m/m", impact: "medium" },
    ];
    setEvents(samples);
    localStorage.setItem(NEWS_KEY, JSON.stringify(samples));
  }

  function saveOutlook() {
    localStorage.setItem(OUTLOOK_KEY, outlook);
    setOutlookSaved(true);
    setTimeout(() => setOutlookSaved(false), 2500);
  }

  // Check if any high-impact news is within +-30 minutes of now
  const nowMs = Date.now();
  const activeNoTrade = events.find((ev) => {
    if (ev.impact !== "high") return false;
    const evMs = new Date(`${ev.date}T${ev.time}:00+06:00`).getTime();
    return Math.abs(evMs - nowMs) <= 30 * 60_000;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
            Phase 6 · News Calendar
          </span>
          <h1 className="mt-2 text-[32px] font-bold leading-[38px] tracking-tight">
            {locale === "bn" ? "ইকোনমিক ক্যালেন্ডার ও Outlook" : "Economic Calendar"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? "Day 102 নিয়ম: Red folder নিউজের ১৫–৩০ মিনিট আগে-পরে নতুন trade নয় (Asia/Dhaka)।"
              : "Day 102 rule: Avoid entries 15–30m before/after Red Folder news (Asia/Dhaka)."}
          </p>
        </div>

        {events.length === 0 && (
          <button type="button" onClick={loadSampleNews} className="btn-secondary">
            Load sample events
          </button>
        )}
      </div>

      {activeNoTrade && (
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-4 py-3.5 text-[14px] text-[var(--negative)]">
          <AlertTriangle size={20} className="mt-0.5 shrink-0" />
          <div>
            <div className="font-semibold">No-trade window active</div>
            <p className="text-[13px] opacity-90">
              {activeNoTrade.currency} — {activeNoTrade.title} ({activeNoTrade.time} Dhaka)
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* News List + Add Form */}
        <div className="space-y-5 lg:col-span-3">
          <form onSubmit={addEvent} className="grouped space-y-3 p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field h-10 text-[13px] tabular"
                required
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="input-field h-10 text-[13px] tabular"
                required
              />
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="USD"
                className="input-field h-10 text-[13px] uppercase"
                required
              />
              <CustomSelect
                value={impact}
                onChange={(v) => setImpact(v as "high" | "medium" | "low")}
                options={[
                  { value: "high", label: "Red (High)", badgeColor: "#ef4444" },
                  { value: "medium", label: "Orange (Med)", badgeColor: "#f59e0b" },
                  { value: "low", label: "Yellow (Low)", badgeColor: "#64748b" },
                ]}
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={locale === "bn" ? "নিউজের নাম (যেমন: CPI, NFP, FOMC)" : "Event title (e.g. CPI, NFP, FOMC)"}
                className="input-field h-10 flex-1 text-[14px]"
                required
              />
              <button type="submit" className="btn-primary h-10 shrink-0">
                <Plus size={15} />
                <span>Add</span>
              </button>
            </div>
          </form>

          {events.length === 0 ? (
            <div className="grouped p-8 text-center text-[14px] text-[var(--label-3)]">
              <Calendar size={22} className="mx-auto mb-2 opacity-40" />
              {locale === "bn"
                ? "এখনো কোনো নিউজ যোগ করা হয়নি। Forex Factory থেকে এই সপ্তাহের red folder নিউজ বসাও।"
                : "No events yet. Add this week's high-impact news from Forex Factory."}
            </div>
          ) : (
            <div className="grouped">
              {events.map((ev) => (
                <div key={ev.id} className="grouped-row">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        background:
                          ev.impact === "high"
                            ? "var(--negative)"
                            : ev.impact === "medium"
                              ? "var(--caution)"
                              : "var(--label-3)",
                      }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold tabular">{ev.currency}</span>
                        <span className="text-[14px]">{ev.title}</span>
                      </div>
                      <div className="text-[12px] text-[var(--label-3)] tabular">
                        {ev.date} · {ev.time} (Dhaka)
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEvent(ev.id)}
                    aria-label="Delete event"
                    className="rounded-lg p-1.5 text-[var(--label-3)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Day 104 Weekly Outlook */}
        <div className="lg:col-span-2">
          <div className="grouped space-y-3 p-5">
            <h2 className="text-[16px] font-semibold">
              {locale === "bn" ? "Weekly Outlook (Day 104)" : "Weekly Outlook (Day 104)"}
            </h2>
            <p className="text-[12px] text-[var(--label-3)]">
              {locale === "bn"
                ? "প্রতি রবিবার ১ পাতার outlook: প্রধান events, শক্তিশালী/দুর্বল মুদ্রা, কোন pair-এ নজর।"
                : "Every Sunday: key events, strong/weak currency bias, and pairs to watch."}
            </p>
            <textarea
              rows={8}
              value={outlook}
              onChange={(e) => setOutlook(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "এই সপ্তাহের মূল ইভেন্ট ও bias লেখো..."
                  : "Write your weekly fundamental + technical bias..."
              }
              className="textarea-field text-[14px]"
            />
            <button type="button" onClick={saveOutlook} className="btn-primary w-full">
              {outlookSaved
                ? locale === "bn"
                  ? "সংরক্ষিত হয়েছে ✓"
                  : "Saved ✓"
                : locale === "bn"
                  ? "Outlook সংরক্ষণ করো"
                  : "Save outlook"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

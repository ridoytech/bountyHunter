"use client";

import {
  CheckCircle2,
  Download,
  Flag,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  loadTrades,
  MISTAKE_TAGS,
  MOOD_OPTIONS,
  PLATFORM_OPTIONS,
  PRE_TRADE_CHECKLIST,
  saveTrades,
  type JournalTrade,
} from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

export default function JournalPage() {
  const { locale } = useAppLocale();
  const [trades, setTrades] = useState<JournalTrade[]>([]);
  const [search, setSearch] = useState("");
  const [ruleFilter, setRuleFilter] = useState<"all" | "followed" | "broken">("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  // New trade state
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PRE_TRADE_CHECKLIST.map((q) => [q.id, true])),
  );
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pair, setPair] = useState("EURUSD");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [setup, setSetup] = useState("");
  const [entry, setEntry] = useState("1.1000");
  const [sl, setSl] = useState("1.0980");
  const [tp, setTp] = useState("1.1040");
  const [lot, setLot] = useState("0.05");
  const [resultR, setResultR] = useState("2");
  const [mood, setMood] = useState("calm");
  const [platform, setPlatform] = useState<string>(PLATFORM_OPTIONS[0]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setTrades(loadTrades());
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("new") === "1") {
        setSheetOpen(true);
        setStep(1);
      }
    }
  }, []);

  const allChecklistPassed = Object.values(checklist).every(Boolean);

  function openNewTrade() {
    setChecklist(Object.fromEntries(PRE_TRADE_CHECKLIST.map((q) => [q.id, true])));
    setSelectedTags([]);
    setNotes("");
    setSetup("");
    setStep(1);
    setSheetOpen(true);
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function handleSaveTrade(e: FormEvent) {
    e.preventDefault();
    const newTrade: JournalTrade = {
      id: crypto.randomUUID(),
      date,
      pair: pair.trim().toUpperCase(),
      side,
      setup: setup.trim() || "—",
      entry: Number(entry),
      sl: Number(sl),
      tp: Number(tp),
      lot: Number(lot),
      result_r: Number(resultR),
      followed_rules: allChecklistPassed,
      mood,
      platform,
      mistake_tags: selectedTags,
      notes: notes.trim(),
      checklist_answers: checklist,
      created_at: new Date().toISOString(),
    };
    const next = [newTrade, ...trades];
    setTrades(next);
    saveTrades(next);
    setSheetOpen(false);
  }

  function deleteTrade(id: string) {
    const next = trades.filter((t) => t.id !== id);
    setTrades(next);
    saveTrades(next);
  }

  function exportCsv() {
    const headers = [
      "date",
      "pair",
      "side",
      "setup",
      "entry",
      "sl",
      "tp",
      "lot",
      "result_r",
      "followed_rules",
      "mood",
      "platform",
      "mistake_tags",
      "notes",
    ];
    const rows = trades.map((t) =>
      [
        t.date,
        t.pair,
        t.side,
        `"${t.setup.replace(/"/g, '""')}"`,
        t.entry,
        t.sl,
        t.tp,
        t.lot,
        t.result_r,
        t.followed_rules ? "yes" : "no",
        t.mood,
        `"${t.platform}"`,
        `"${t.mistake_tags.join("|")}"`,
        `"${t.notes.replace(/"/g, '""')}"`,
      ].join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bounty-hunter-journal-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trades.filter((t) => {
      if (ruleFilter === "followed" && !t.followed_rules) return false;
      if (ruleFilter === "broken" && t.followed_rules) return false;
      if (tagFilter !== "all" && !t.mistake_tags.includes(tagFilter)) return false;
      if (q) {
        const hay = `${t.pair} ${t.setup} ${t.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [trades, search, ruleFilter, tagFilter]);

  const totalR = useMemo(
    () => filtered.reduce((acc, t) => acc + t.result_r, 0),
    [filtered],
  );
  const rulesPct = useMemo(() => {
    if (filtered.length === 0) return null;
    const ok = filtered.filter((t) => t.followed_rules).length;
    return Math.round((ok / filtered.length) * 100);
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
            {locale === "bn" ? "ট্রেডিং জার্নাল" : "Journal"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? "Day 53 টেমপ্লেট + Day 54 Pre-trade Checklist"
              : "Day 53 template + Day 54 Pre-trade Checklist"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {trades.length > 0 && (
            <button type="button" onClick={exportCsv} className="btn-secondary">
              <Download size={15} />
              <span>CSV</span>
            </button>
          )}
          <button type="button" onClick={openNewTrade} className="btn-primary">
            <Plus size={16} />
            <span>{locale === "bn" ? "নতুন ট্রেড" : "Add trade"}</span>
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">Trades</div>
          <div className="mt-1 text-[24px] font-bold tabular">{filtered.length}</div>
        </div>
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">Total R</div>
          <div
            className={`mt-1 text-[24px] font-bold tabular ${
              totalR > 0
                ? "text-[var(--positive)]"
                : totalR < 0
                  ? "text-[var(--negative)]"
                  : ""
            }`}
          >
            {totalR > 0 ? `+${totalR.toFixed(1)}R` : `${totalR.toFixed(1)}R`}
          </div>
        </div>
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">Rules %</div>
          <div className="mt-1 text-[24px] font-bold tabular">
            {rulesPct !== null ? `${rulesPct}%` : "—"}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === "bn" ? "Pair বা setup খোঁজো..." : "Search pair or setup..."}
            className="input-field h-10 pl-9 text-[14px]"
          />
        </div>

        <select
          value={ruleFilter}
          onChange={(e) =>
            setRuleFilter(e.target.value as "all" | "followed" | "broken")
          }
          className="input-field h-10 w-auto text-[14px]"
        >
          <option value="all">{locale === "bn" ? "সব ট্রেড" : "All rules"}</option>
          <option value="followed">{locale === "bn" ? "নিয়ম মানা" : "Rules followed"}</option>
          <option value="broken">{locale === "bn" ? "নিয়ম ভাঙা" : "Rules broken"}</option>
        </select>

        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="input-field h-10 w-auto text-[14px]"
        >
          <option value="all">{locale === "bn" ? "সব ভুলের ট্যাগ" : "All tags"}</option>
          {MISTAKE_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {/* Trade list */}
      {filtered.length === 0 ? (
        <div className="grouped p-8 text-center">
          <p className="text-[15px] text-[var(--label-2)]">
            {locale === "bn"
              ? "এখনো কোনো ট্রেড নেই। প্রথম ডেমো ট্রেড যোগ করে হিসাব শুরু করো।"
              : "No trades yet. Log your first demo trade to see stats here."}
          </p>
          <button type="button" onClick={openNewTrade} className="btn-primary mt-4">
            <Plus size={16} />
            <span>{locale === "bn" ? "প্রথম ট্রেড যোগ করো" : "Add trade"}</span>
          </button>
        </div>
      ) : (
        <div className="grouped">
          {filtered.map((trade) => (
            <div key={trade.id} className="grouped-row flex-wrap gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {trade.followed_rules ? (
                  <ShieldCheck
                    size={18}
                    className="shrink-0 text-[var(--positive)]"
                    aria-label="Rules followed"
                  />
                ) : (
                  <Flag
                    size={18}
                    className="shrink-0 text-[var(--negative)]"
                    aria-label="Rules broken"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold tabular">{trade.pair}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase ${
                        trade.side === "buy"
                          ? "bg-[var(--positive-soft)] text-[var(--positive)]"
                          : "bg-[var(--negative-soft)] text-[var(--negative)]"
                      }`}
                    >
                      {trade.side}
                    </span>
                    <span className="text-[13px] text-[var(--label-2)]">
                      {trade.setup}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-[var(--label-3)]">
                    <span className="tabular">{trade.date}</span>
                    <span>· {trade.platform}</span>
                    <span className="tabular">· {trade.lot} lot</span>
                    {trade.mistake_tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[var(--caution-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--caution)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-[16px] font-bold tabular ${
                    trade.result_r > 0
                      ? "text-[var(--positive)]"
                      : trade.result_r < 0
                        ? "text-[var(--negative)]"
                        : "text-[var(--label-2)]"
                  }`}
                >
                  {trade.result_r > 0
                    ? `+${trade.result_r.toFixed(1)}R`
                    : `${trade.result_r.toFixed(1)}R`}
                </span>
                <button
                  type="button"
                  onClick={() => deleteTrade(trade.id)}
                  aria-label="Delete trade"
                  className="rounded-lg p-1.5 text-[var(--label-3)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Trade Sheet */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-[24px] border border-[var(--separator)] bg-[var(--surface)] p-5 md:rounded-[24px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-[20px] font-bold">
                  {step === 1
                    ? locale === "bn"
                      ? "ধাপ ১: Pre-trade Checklist"
                      : "Step 1: Pre-trade Checklist"
                    : locale === "bn"
                      ? "ধাপ ২: ট্রেড বিবরণ ও ফল"
                      : "Step 2: Trade details & result"}
                </h2>
                <p className="text-[12px] text-[var(--label-3)]">
                  {step === 1
                    ? locale === "bn"
                      ? "যেকোনো একটি 'না' হলে ট্রেড নিয়ম-ভাঙা চিহ্নিত হবে।"
                      : "Any 'No' marks this trade as rule-breaking (still saved)."
                    : "Day 53 journal template"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="rounded-full bg-[var(--surface-2)] p-2 text-[var(--label-2)]"
              >
                <X size={16} />
              </button>
            </div>

            {step === 1 ? (
              <div className="space-y-3">
                {PRE_TRADE_CHECKLIST.map((q) => {
                  const val = checklist[q.id] ?? true;
                  return (
                    <div
                      key={q.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)]/60 p-3"
                    >
                      <span className="text-[14px]">
                        {locale === "bn" ? q.bn : q.en}
                      </span>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => setChecklist({ ...checklist, [q.id]: true })}
                          className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold ${
                            val
                              ? "bg-[var(--positive-soft)] text-[var(--positive)]"
                              : "bg-[var(--surface)] text-[var(--label-3)]"
                          }`}
                        >
                          {locale === "bn" ? "হ্যাঁ" : "Yes"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setChecklist({ ...checklist, [q.id]: false })}
                          className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold ${
                            !val
                              ? "bg-[var(--negative-soft)] text-[var(--negative)]"
                              : "bg-[var(--surface)] text-[var(--label-3)]"
                          }`}
                        >
                          {locale === "bn" ? "না" : "No"}
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] ${
                    allChecklistPassed
                      ? "bg-[var(--positive-soft)] text-[var(--positive)]"
                      : "bg-[var(--caution-soft)] text-[var(--caution)]"
                  }`}
                >
                  <CheckCircle2 size={16} />
                  <span>
                    {allChecklistPassed
                      ? locale === "bn"
                        ? "সব শর্ত মেনেছ — নিয়ম মানা ট্রেড"
                        : "All passed — marked as rules followed"
                      : locale === "bn"
                        ? "কিছু শর্ত 'না' — ট্রেড 'নিয়ম-ভাঙা' হিসেবে সেভ হবে"
                        : "Some items 'No' — will be flagged as rule-breaking"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-primary w-full"
                >
                  {locale === "bn" ? "পরবর্তী ধাপ" : "Continue to details"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveTrade} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="input-field h-10 text-[14px] tabular"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Pair</label>
                    <input
                      type="text"
                      value={pair}
                      onChange={(e) => setPair(e.target.value)}
                      className="input-field h-10 text-[14px] uppercase tabular"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Side</label>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-2)] p-1">
                      <button
                        type="button"
                        onClick={() => setSide("buy")}
                        className={`h-8 rounded-lg text-[13px] font-semibold ${
                          side === "buy"
                            ? "bg-[var(--positive-soft)] text-[var(--positive)]"
                            : "text-[var(--label-3)]"
                        }`}
                      >
                        Buy
                      </button>
                      <button
                        type="button"
                        onClick={() => setSide("sell")}
                        className={`h-8 rounded-lg text-[13px] font-semibold ${
                          side === "sell"
                            ? "bg-[var(--negative-soft)] text-[var(--negative)]"
                            : "text-[var(--label-3)]"
                        }`}
                      >
                        Sell
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Platform</label>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      className="input-field h-10 text-[13px]"
                    >
                      {PLATFORM_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] text-[var(--label-2)]">Setup</label>
                  <input
                    type="text"
                    value={setup}
                    onChange={(e) => setSetup(e.target.value)}
                    placeholder="e.g. BOS + FVG retest"
                    className="input-field h-10 text-[14px]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Entry</label>
                    <input
                      type="number"
                      step="any"
                      value={entry}
                      onChange={(e) => setEntry(e.target.value)}
                      className="input-field h-10 text-[14px] tabular"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">SL</label>
                    <input
                      type="number"
                      step="any"
                      value={sl}
                      onChange={(e) => setSl(e.target.value)}
                      className="input-field h-10 text-[14px] tabular"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">TP</label>
                    <input
                      type="number"
                      step="any"
                      value={tp}
                      onChange={(e) => setTp(e.target.value)}
                      className="input-field h-10 text-[14px] tabular"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Lot</label>
                    <input
                      type="number"
                      step="any"
                      value={lot}
                      onChange={(e) => setLot(e.target.value)}
                      className="input-field h-10 text-[14px] tabular"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Result (R)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={resultR}
                      onChange={(e) => setResultR(e.target.value)}
                      className="input-field h-10 text-[14px] tabular"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[var(--label-2)]">Mood</label>
                    <select
                      value={mood}
                      onChange={(e) => setMood(e.target.value)}
                      className="input-field h-10 text-[13px]"
                    >
                      {MOOD_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {locale === "bn" ? m.bn : m.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
                    {locale === "bn" ? "ভুলের ট্যাগ (একাধিক বাছাই)" : "Mistake tags"}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {MISTAKE_TAGS.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition ${
                            active
                              ? "border-[var(--caution)] bg-[var(--caution-soft)] text-[var(--caution)]"
                              : "border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label-2)]"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] text-[var(--label-2)]">Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="textarea-field text-[14px]"
                    placeholder={locale === "bn" ? "কী শিখলে?" : "What did you learn?"}
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary"
                  >
                    Back
                  </button>
                  <button type="submit" className="btn-primary flex-1">
                    {locale === "bn" ? "ট্রেড সংরক্ষণ করো" : "Save trade"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

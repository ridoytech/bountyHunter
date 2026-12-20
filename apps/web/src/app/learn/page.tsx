"use client";

import {
  CheckCircle2,
  Download,
  GraduationCap,
  RotateCw,
  Upload,
  XCircle,
} from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { loadTrades, saveTrades, type JournalTrade } from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

interface QuizQ {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

const QUIZ_BANK: QuizQ[] = [
  {
    id: "q1",
    q: "Balance $1,000, risk 1% ($10), SL 20 pips হলে standard pip value $10 ধরে lot কত?",
    options: ["0.50 lot", "0.05 lot", "0.01 lot", "0.20 lot"],
    answer: 1,
    explain: "lot = $10 ÷ (20 × $10) = 0.05 lot।",
  },
  {
    id: "q2",
    q: "RR 1:2 হলে Breakeven Win Rate কত?",
    options: ["50%", "25%", "33.3%", "40%"],
    answer: 2,
    explain: "1 ÷ (1 + 2) = 33.3%।",
  },
  {
    id: "q3",
    q: "Account 50% drawdown-এ গেলে মূল জায়গায় ফিরতে কত % লাভ লাগবে?",
    options: ["50%", "75%", "100%", "125%"],
    answer: 2,
    explain: "0.5 ÷ (1 − 0.5) = 1.0 → 100%।",
  },
  {
    id: "q4",
    q: "Win rate 40% এবং RR 1:2 হলে Expectancy (R) কত?",
    options: ["+0.2R", "+0.4R", "0.0R", "-0.2R"],
    answer: 0,
    explain: "(0.4 × 2) − (0.6 × 1) = 0.8 − 0.6 = +0.2R।",
  },
  {
    id: "q5",
    q: "SMC-তে BISI মানে কী?",
    options: ["Bearish FVG", "Bullish FVG", "Breaker Block", "Daily Bias"],
    answer: 1,
    explain: "BISI (Buy-side Imbalance, Sell-side Inefficiency) = Bullish FVG।",
  },
  {
    id: "q6",
    q: "0.5 lot EURUSD @ 1.20, leverage 1:200 হলে margin কত?",
    options: ["$600", "$300", "$150", "$220"],
    answer: 1,
    explain: "(0.5 × 100,000 × 1.20) ÷ 200 = $60,000 ÷ 200 = $300।",
  },
];

const FLASHCARDS = [
  { term: "BOS", def: "Break of Structure — trend-এর দিকে আগের high/low ভাঙা (trend চলছে)।" },
  { term: "CHoCH", def: "Change of Character — উল্টো দিকে প্রথম structure ভাঙা (reversal ইঙ্গিত)।" },
  { term: "MSS", def: "Market Structure Shift — displacement সহ দিক বদলের নিশ্চিত ভাঙন।" },
  { term: "BISI", def: "Buy-side Imbalance, Sell-side Inefficiency — Bullish Fair Value Gap।" },
  { term: "SIBI", def: "Sell-side Imbalance, Buy-side Inefficiency — Bearish Fair Value Gap।" },
  { term: "IFVG", def: "Inverse FVG — body দিয়ে FVG ভেঙে গেলে উল্টো দিকের zone হয়।" },
  { term: "BPR", def: "Balanced Price Range — bullish ও bearish FVG-র overlap এলাকা।" },
  { term: "OTE", def: "Optimal Trade Entry — Fibonacci 62%–79% pullback এলাকা।" },
  { term: "AMD", def: "Accumulation → Manipulation (sweep) → Distribution (আসল চাল)।" },
  { term: "SMT", def: "Correlated pair-এ একটা নতুন high/low করল কিন্তু অন্যটা করল না।" },
  { term: "Pin Bar", def: "ছোট body ও লম্বা wick — key level-এ rejection বোঝায়।" },
  { term: "Marubozu", def: "প্রায় wick-ছাড়া বড় body candle — শক্তিশালী momentum।" },
];

const MISSED_KEY = "bh-quiz-missed-v1";
const BACKUP_KEYS = [
  "bh-tracker-v1",
  "bh-journal-v1",
  "bh-daily-logs-v1",
  "bh-loss-protocol-v1",
  "bh-profile-draft",
  "bh-notes-v1",
  "bh-strategy-versions-v1",
  "bh-golive-v1",
  "bh-notif-prefs-v1",
  "bh-news-events-v1",
  "bh-weekly-outlook-v1",
  "bh-quiz-missed-v1",
];

type Tab = "quiz" | "flashcards" | "data";

export default function LearnPage() {
  const { locale } = useAppLocale();
  const [tab, setTab] = useState<Tab>("quiz");

  // Quiz state
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  // Flashcards state
  const [fcIdx, setFcIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Import/backup status
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(MISSED_KEY);
      if (raw) setMissedIds(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
  }, []);

  const orderedQuiz = [
    ...QUIZ_BANK.filter((q) => missedIds.includes(q.id)),
    ...QUIZ_BANK.filter((q) => !missedIds.includes(q.id)),
  ];
  const currentQ = orderedQuiz[qIdx % orderedQuiz.length]!;
  const currentCard = FLASHCARDS[fcIdx % FLASHCARDS.length]!;

  function selectOption(i: number) {
    if (picked !== null) return;
    setPicked(i);
    const correct = i === currentQ.answer;
    const nextMissed = correct
      ? missedIds.filter((id) => id !== currentQ.id)
      : [...new Set([...missedIds, currentQ.id])];
    setMissedIds(nextMissed);
    localStorage.setItem(MISSED_KEY, JSON.stringify(nextMissed));
  }

  function nextQuestion() {
    setPicked(null);
    setQIdx((i) => i + 1);
  }

  function handleExportBackup() {
    const payload: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      app: "Bounty Hunter — Forex Mastery OS",
      data: {},
    };
    const dataMap: Record<string, string | null> = {};
    for (const k of BACKUP_KEYS) {
      dataMap[k] = localStorage.getItem(k);
    }
    payload.data = dataMap;
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bounty-hunter-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Full JSON backup downloaded!");
  }

  function handleRestoreBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          data?: Record<string, string | null>;
        };
        if (!parsed.data) throw new Error("Invalid backup format");
        for (const [k, v] of Object.entries(parsed.data)) {
          if (typeof v === "string") localStorage.setItem(k, v);
        }
        setMsg("Backup restored! Reload page to see all restored data.");
      } catch {
        setMsg("Invalid backup JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function handleImportCsv(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const lines = String(reader.result)
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length < 2) {
          setMsg("CSV has no data rows.");
          return;
        }
        const existing = loadTrades();
        const imported: JournalTrade[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i]!.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
          if (cols.length < 9) continue;
          imported.push({
            id: crypto.randomUUID(),
            date: cols[0] || new Date().toISOString().slice(0, 10),
            pair: (cols[1] || "EURUSD").toUpperCase(),
            side: cols[2]?.toLowerCase() === "sell" ? "sell" : "buy",
            setup: cols[3] || "CSV Import",
            entry: Number(cols[4]) || 0,
            sl: Number(cols[5]) || 0,
            tp: Number(cols[6]) || 0,
            lot: Number(cols[7]) || 0.01,
            result_r: Number(cols[8]) || 0,
            followed_rules: cols[9]?.toLowerCase() !== "no",
            mood: cols[10] || "calm",
            platform: "CSV Import",
            mistake_tags: [],
            notes: cols[11] || "",
            checklist_answers: {},
            created_at: new Date().toISOString(),
          });
        }
        saveTrades([...imported, ...existing]);
        setMsg(`Imported ${imported.length} trades into Journal!`);
      } catch {
        setMsg("Failed to parse CSV file.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
          Phase 9 · Learn &amp; Automation
        </span>
        <h1 className="mt-2 text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "কুইজ, Flashcard ও ব্যাকআপ" : "Learn & Backup"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "Spaced repetition কুইজ, SMC/Candlestick flashcard, CSV ইমপোর্ট ও এক ক্লিকে ব্যাকআপ।"
            : "Spaced repetition quiz, SMC/Candlestick flashcards, CSV import & full backup."}
        </p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[var(--separator)] bg-[var(--surface)] p-1.5">
        {(
          [
            { id: "quiz", label: "Quiz" },
            { id: "flashcards", label: "Flashcards" },
            { id: "data", label: "CSV Import & Backup" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-xl px-4 py-2 text-[13px] font-semibold transition ${
              tab === t.id
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--label-2)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "quiz" && (
        <div className="grouped space-y-4 p-6">
          <div className="flex items-center justify-between text-[12px] text-[var(--label-3)]">
            <span className="flex items-center gap-1.5">
              <GraduationCap size={16} className="text-[var(--accent)]" />
              Question {(qIdx % orderedQuiz.length) + 1} / {orderedQuiz.length}
            </span>
            {missedIds.length > 0 && (
              <span className="text-[var(--caution)]">
                Review queue: {missedIds.length}
              </span>
            )}
          </div>

          <h2 className="text-[19px] font-semibold leading-snug">{currentQ.q}</h2>

          <div className="space-y-2">
            {currentQ.options.map((opt, i) => {
              const isPicked = picked === i;
              const isRight = i === currentQ.answer;
              let cls = "border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label)]";
              if (picked !== null) {
                if (isRight) cls = "border-[var(--positive)] bg-[var(--positive-soft)] text-[var(--positive)]";
                else if (isPicked) cls = "border-[var(--negative)] bg-[var(--negative-soft)] text-[var(--negative)]";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectOption(i)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-[15px] font-medium transition ${cls}`}
                >
                  <span>{opt}</span>
                  {picked !== null && isRight && <CheckCircle2 size={18} />}
                  {picked !== null && isPicked && !isRight && <XCircle size={18} />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="rounded-xl bg-[var(--surface-2)] p-3.5 text-[14px] text-[var(--label-2)]">
              {currentQ.explain}
            </div>
          )}

          <button type="button" onClick={nextQuestion} className="btn-primary">
            Next question
          </button>
        </div>
      )}

      {tab === "flashcards" && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="grouped flex min-h-[220px] w-full flex-col items-center justify-center p-8 text-center transition hover:bg-[var(--surface-2)]/40"
          >
            <div className="text-[12px] uppercase tracking-wider text-[var(--label-3)]">
              {flipped ? "Definition" : "Term (tap to flip)"} · {(fcIdx % FLASHCARDS.length) + 1}/{FLASHCARDS.length}
            </div>
            <div className="mt-3 text-[26px] font-bold">
              {flipped ? currentCard.def : currentCard.term}
            </div>
            <RotateCw size={18} className="mt-5 text-[var(--accent)]" />
          </button>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setFcIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
              }}
              className="btn-secondary"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setFcIdx((i) => (i + 1) % FLASHCARDS.length);
              }}
              className="btn-primary"
            >
              Next card
            </button>
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="space-y-4">
          <div className="grouped space-y-3 p-5">
            <h2 className="text-[16px] font-semibold">CSV Trade Import</h2>
            <p className="text-[13px] text-[var(--label-2)]">
              Columns: <code>date,pair,side,setup,entry,sl,tp,lot,result_r,followed_rules,mood,notes</code>
            </p>
            <label className="btn-secondary inline-flex cursor-pointer">
              <Upload size={15} />
              <span>Upload CSV file</span>
              <input type="file" accept=".csv,text/csv" onChange={handleImportCsv} className="hidden" />
            </label>
          </div>

          <div className="grouped space-y-3 p-5">
            <h2 className="text-[16px] font-semibold">One-Click Full Backup (JSON)</h2>
            <p className="text-[13px] text-[var(--label-2)]">
              তোমার ১৪০ দিনের অগ্রগতি, জার্নাল, নোট, প্ল্যান ভার্সন ও চেকলিস্ট — সব এক ফাইলে ব্যাকআপ ও রিস্টোর করো।
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleExportBackup} className="btn-primary">
                <Download size={16} />
                <span>Download backup</span>
              </button>
              <label className="btn-secondary inline-flex cursor-pointer">
                <Upload size={15} />
                <span>Restore backup</span>
                <input type="file" accept=".json,application/json" onChange={handleRestoreBackup} className="hidden" />
              </label>
            </div>
          </div>

          {msg && (
            <div className="rounded-xl bg-[var(--positive-soft)] px-4 py-3 text-[14px] text-[var(--positive)]">
              {msg}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

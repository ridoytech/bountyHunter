"use client";

import { AlertTriangle, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { calculateBacktestMetrics } from "@bounty/shared";
import { loadTrades } from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

type Kind = "journal_pattern" | "weekly_report" | "rule_checker";

const VAGUE_WORDS = ["মনে হলে", "হয়তো", "ভালো লাগলে", "মাঝে মাঝে", "maybe", "feels like", "sometimes"];

export default function AiPage() {
  const { locale } = useAppLocale();
  const [kind, setKind] = useState<Kind>("journal_pattern");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trades = loadTrades();
    if (kind === "journal_pattern" || kind === "weekly_report") {
      if (trades.length > 0) {
        const m = calculateBacktestMetrics(trades);
        const tagCounts: Record<string, number> = {};
        for (const t of trades) {
          for (const tag of t.mistake_tags) {
            tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
          }
        }
        setInput(
          JSON.stringify(
            {
              trades: m.totalTrades,
              winRatePct: m.winRatePct,
              expectancyR: m.expectancyR,
              maxDrawdownR: m.maxDrawdownR,
              longestLosingStreak: m.longestLosingStreak,
              ruleFollowedPct: m.ruleFollowedPct,
              mistakes: tagCounts,
            },
            null,
            2,
          ),
        );
      } else {
        setInput("No trades logged yet. Load 20 demo trades in Insights or paste your summary here.");
      }
    } else {
      setInput(
        "Pair: EURUSD\nSession: London\nEntry: মনে হলে buy নেব যদি candle ভালো লাগে।\nSL: swing low এর নিচে।\nRisk: 1%.",
      );
    }
    setResult(null);
    setSourceLabel("");
  }, [kind]);

  async function runAnalysis() {
    setLoading(true);
    setResult(null);
    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    try {
      if (apiBase) {
        const res = await fetch(`${apiBase.replace(/\/$/, "")}/ai/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind, content: input }),
        });
        if (res.ok) {
          const data = (await res.json()) as { analysis: string };
          setResult(data.analysis);
          setSourceLabel("Live Groq AI (Llama 3.3 70B)");
          setLoading(false);
          return;
        }
      }
    } catch {
      // fall through to local deterministic preview
    }

    // Local deterministic preview (keeps UI useful before Render API is connected)
    if (kind === "rule_checker") {
      const found = VAGUE_WORDS.filter((w) =>
        input.toLowerCase().includes(w.toLowerCase()),
      );
      setResult(
        found.length > 0
          ? `অস্পষ্ট শব্দ পাওয়া গেছে: ${found.join(", ")}\n\nপ্রশ্ন:\n১. এই শর্তগুলোকে কীভাবে পরিমাপযোগ্য (yes/no) নিয়মে লিখবে যাতে অন্য কেউ পড়ে একই setup চিনতে পারে?\n২. ঠিক কোন timeframe ও candle close-এ entry নিশ্চিত হবে?`
          : "কোনো সাধারণ অস্পষ্ট শব্দ পাওয়া যায়নি। তবে প্রতিটি শর্ত আরেকবার যাচাই করো — entry, SL, TP ও no-trade নিয়ম পরিষ্কার কি না।",
      );
    } else {
      setResult(
        `বিশ্লেষণ প্রিভিউ (Live Groq সংযোগের জন্য Render API-তে GROQ_API_KEY ও Vercel-এ NEXT_PUBLIC_API_URL সেট করো):\n\n১. তোমার নিয়ম মানার হার ৯০%-এর নিচে থাকলে কোন মানসিক অবস্থায় বা কোন session-এ সবচেয়ে বেশি নিয়ম ভাঙছ?\n২. ভুলের ট্যাগগুলোর মধ্যে কোন একটি বাদ দিলে সবচেয়ে বড় উন্নতি আসবে?\n৩. পরবর্তী ১০টি trade-এ শুধু একটি উন্নতির লক্ষ্য বেছে নাও।`,
      );
    }
    setSourceLabel("Local preview (Render API pending)");
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
          Phase 8 · Groq AI Analysis
        </span>
        <h1 className="mt-2 text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "AI বিশ্লেষণ" : "AI Analysis"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "জার্নাল প্যাটার্ন, সাপ্তাহিক রিপোর্ট ও Strategy Rule পরীক্ষক — কোনো trade advice নয়।"
            : "Journal patterns, weekly report & rule-doc checker. No trade advice."}
        </p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[var(--separator)] bg-[var(--surface)] p-1.5">
        {(
          [
            { id: "journal_pattern", label: "Journal Patterns" },
            { id: "weekly_report", label: "Weekly Report (Day 136)" },
            { id: "rule_checker", label: "Rule Doc Checker" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setKind(t.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${
              kind === t.id
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--label-2)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grouped space-y-4 p-5">
        <label className="block text-[13px] text-[var(--label-2)]">
          {kind === "rule_checker"
            ? "তোমার Strategy Rule Document এখানে পেস্ট করো"
            : "বিশ্লেষণের জন্য জার্নাল সারসংক্ষেপ (স্বয়ংক্রিয়ভাবে লোড হয়েছে)"}
        </label>
        <textarea
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="textarea-field font-mono text-[13px]"
        />
        <button
          type="button"
          disabled={loading}
          onClick={runAnalysis}
          className="btn-primary"
        >
          <Sparkles size={16} />
          <span>{loading ? "বিশ্লেষণ চলছে..." : "Analyze করো"}</span>
        </button>
      </div>

      {result && (
        <div className="grouped p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">AI Analysis Result</h2>
            <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--label-3)]">
              {sourceLabel}
            </span>
          </div>
          <p className="whitespace-pre-line text-[14px] leading-relaxed text-[var(--label)]">
            {result}
          </p>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-[var(--separator)] bg-[var(--surface)] px-4 py-3 text-[12px] text-[var(--label-3)]">
        <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[var(--caution)]" />
        <p>
          আউটপুট শুধু বিশ্লেষণ ও প্রতিফলনের প্রশ্ন — কোনো trade signal বা আর্থিক পরামর্শ নয়।
        </p>
      </div>
    </div>
  );
}

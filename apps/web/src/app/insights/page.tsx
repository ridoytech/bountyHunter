"use client";

import { BarChart3, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  calculateBacktestMetrics,
  runMonteCarlo,
  type MonteCarloResult,
} from "@bounty/shared";
import {
  generateSampleDemoTrades,
  loadDailyLogs,
  loadTrades,
  MISTAKE_TAGS,
  MOOD_OPTIONS,
  saveTrades,
  type DailyLogEntry,
  type JournalTrade,
} from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

type Tab = "backtest" | "montecarlo" | "psychology";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function InsightsPage() {
  const { locale } = useAppLocale();
  const [tab, setTab] = useState<Tab>("backtest");
  const [trades, setTrades] = useState<JournalTrade[]>([]);
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLogEntry>>({});

  // Monte Carlo controls
  const [mcWinRate, setMcWinRate] = useState("45");
  const [mcRR, setMcRR] = useState("2");
  const [mcTrades, setMcTrades] = useState("100");
  const [mcSims, setMcSims] = useState("10000");
  const [mcResult, setMcResult] = useState<MonteCarloResult | null>(null);

  useEffect(() => {
    const loaded = loadTrades();
    setTrades(loaded);
    setDailyLogs(loadDailyLogs());
    if (loaded.length > 0) {
      const m = calculateBacktestMetrics(loaded);
      setMcWinRate(String(m.winRatePct || 45));
      if (m.avgWinR > 0 && m.avgLossR > 0) {
        setMcRR((m.avgWinR / m.avgLossR).toFixed(2));
      }
    }
  }, []);

  const chronological = useMemo(
    () => [...trades].sort((a, b) => a.date.localeCompare(b.date)),
    [trades],
  );
  const metrics = useMemo(
    () => calculateBacktestMetrics(chronological),
    [chronological],
  );

  const noSetupDays = useMemo(
    () => Object.values(dailyLogs).filter((d) => d.outcome === "no_setup").length,
    [dailyLogs],
  );
  const tradedDays = useMemo(
    () => Object.values(dailyLogs).filter((d) => d.outcome === "traded").length,
    [dailyLogs],
  );

  // Leak finder by Pair
  const byPair = useMemo(() => {
    const map = new Map<string, { count: number; totalR: number; wins: number }>();
    for (const t of trades) {
      const cur = map.get(t.pair) ?? { count: 0, totalR: 0, wins: 0 };
      cur.count += 1;
      cur.totalR += t.result_r;
      if (t.result_r > 0) cur.wins += 1;
      map.set(t.pair, cur);
    }
    return [...map.entries()].map(([pair, s]) => ({
      pair,
      count: s.count,
      avgR: s.totalR / s.count,
      wr: Math.round((s.wins / s.count) * 100),
      totalR: s.totalR,
    }));
  }, [trades]);

  // Emotion vs result
  const moodStats = useMemo(() => {
    return MOOD_OPTIONS.map((m) => {
      const list = trades.filter((t) => t.mood === m.id);
      const count = list.length;
      const avgR = count > 0 ? list.reduce((s, t) => s + t.result_r, 0) / count : 0;
      const rulesPct =
        count > 0
          ? Math.round((list.filter((t) => t.followed_rules).length / count) * 100)
          : 0;
      return {
        id: m.id,
        label: locale === "bn" ? m.bn : m.en,
        count,
        avgR,
        rulesPct,
      };
    });
  }, [trades, locale]);

  // Mistake heatmap (tag x day-of-week)
  const heatmap = useMemo(() => {
    const counts: Record<string, number[]> = {};
    for (const tag of MISTAKE_TAGS) {
      counts[tag] = [0, 0, 0, 0, 0, 0, 0];
    }
    for (const t of trades) {
      const dow = new Date(`${t.date}T00:00:00`).getDay();
      for (const tag of t.mistake_tags) {
        if (!counts[tag]) counts[tag] = [0, 0, 0, 0, 0, 0, 0];
        const arr = counts[tag];
        if (arr && arr[dow] !== undefined) arr[dow] += 1;
      }
    }
    return counts;
  }, [trades]);

  function handleRunMonteCarlo() {
    const res = runMonteCarlo({
      winRatePct: Number(mcWinRate),
      avgRR: Number(mcRR),
      tradesPerSim: Math.min(500, Math.max(10, Number(mcTrades))),
      simulations: Math.min(10000, Math.max(100, Number(mcSims))),
      seed: 20261220,
      samplePathsCount: 22,
    });
    setMcResult(res);
  }

  function handleLoadDemo() {
    const demo = generateSampleDemoTrades();
    setTrades(demo);
    saveTrades(demo);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
            {locale === "bn" ? "ইনসাইটস ও ব্যাকটেস্ট" : "Insights"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? "Backtest, নিয়ম মানার স্কোর, Monte Carlo ও ভুলের হিটম্যাপ"
              : "Backtest stats, discipline score, Monte Carlo & mistake heatmap"}
          </p>
        </div>

        {trades.length === 0 && (
          <button type="button" onClick={handleLoadDemo} className="btn-secondary">
            <Sparkles size={15} />
            <span>{locale === "bn" ? "২০টি Demo ট্রেড লোড করো" : "Load 20 demo trades"}</span>
          </button>
        )}
      </div>

      {/* Segmented tabs */}
      <div className="flex gap-1.5 rounded-2xl border border-[var(--separator)] bg-[var(--surface)] p-1.5">
        {(
          [
            { id: "backtest", label: locale === "bn" ? "ব্যাকটেস্ট" : "Backtest" },
            { id: "montecarlo", label: "Monte Carlo" },
            { id: "psychology", label: locale === "bn" ? "ভুল ও আবেগ" : "Heatmap & Mood" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
              tab === item.id
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "backtest" && (
        <div className="space-y-5">
          {/* 100-trade progress */}
          <div className="grouped p-5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-[var(--label-2)]">
                {locale === "bn" ? "১০০ ট্রেডের ব্যাকটেস্ট লক্ষ্য" : "100-trade backtest goal"}
              </span>
              <span className="font-semibold tabular">{metrics.totalTrades} / 100</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${Math.min(100, metrics.totalTrades)}%` }}
              />
            </div>
          </div>

          {/* Equity Curve */}
          <div className="grouped p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold">Equity Curve (R)</h2>
              <span
                className={`text-[15px] font-bold tabular ${
                  metrics.totalR >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
                }`}
              >
                {metrics.totalR >= 0 ? `+${metrics.totalR}R` : `${metrics.totalR}R`}
              </span>
            </div>
            {metrics.equityCurve.length < 2 ? (
              <div className="flex h-40 flex-col items-center justify-center text-[14px] text-[var(--label-3)]">
                <BarChart3 size={24} className="mb-2 opacity-40" />
                <span>
                  {locale === "bn"
                    ? "কমপক্ষে ২টি ট্রেড থাকলে equity curve দেখা যাবে।"
                    : "Log at least 2 trades to see your equity curve."}
                </span>
              </div>
            ) : (
              <EquityChart values={metrics.equityCurve} />
            )}
          </div>

          {/* Stat grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Win Rate" value={`${metrics.winRatePct}%`} />
            <Stat
              label="Expectancy"
              value={`${metrics.expectancyR >= 0 ? `+${metrics.expectancyR}` : metrics.expectancyR}R`}
              tone={metrics.expectancyR >= 0 ? "pos" : "neg"}
            />
            <Stat
              label="Rules Followed"
              value={`${metrics.ruleFollowedPct}%`}
              tone={metrics.ruleFollowedPct >= 90 ? "pos" : undefined}
            />
            <Stat label="Max Drawdown" value={`-${metrics.maxDrawdownR}R`} tone="neg" />
            <Stat label="Longest Loss Streak" value={`${metrics.longestLosingStreak}`} />
            <Stat
              label={locale === "bn" ? "শূন্য-ট্রেড সফল দিন" : "Zero-trade wins"}
              value={`${noSetupDays} / ${noSetupDays + tradedDays || 0}`}
            />
          </div>

          {/* Leak finder by Pair */}
          {byPair.length > 0 && (
            <div className="grouped">
              <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
                {locale === "bn" ? "Leak খোঁজা (Pair অনুযায়ী)" : "Leak Finder (by Pair)"}
              </div>
              {byPair.map((row) => (
                <div key={row.pair} className="grouped-row">
                  <div>
                    <span className="font-semibold tabular">{row.pair}</span>
                    <span className="ml-2 text-[12px] text-[var(--label-3)] tabular">
                      {row.count} trades · WR {row.wr}%
                    </span>
                  </div>
                  <span
                    className={`font-semibold tabular ${
                      row.totalR >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
                    }`}
                  >
                    {row.totalR >= 0 ? `+${row.totalR.toFixed(1)}R` : `${row.totalR.toFixed(1)}R`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "montecarlo" && (
        <div className="space-y-5">
          <div className="grouped grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <MiniField label="Win Rate (%)" value={mcWinRate} onChange={setMcWinRate} />
            <MiniField label="Avg RR" value={mcRR} onChange={setMcRR} />
            <MiniField label="Trades / sim" value={mcTrades} onChange={setMcTrades} />
            <MiniField label="Simulations" value={mcSims} onChange={setMcSims} />
          </div>

          <button type="button" onClick={handleRunMonteCarlo} className="btn-primary">
            {locale === "bn" ? "সিমুলেশন চালাও" : "Run simulation"}
          </button>

          {metrics.totalTrades < 30 && (
            <div className="rounded-xl bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
              {locale === "bn"
                ? "নমুনা খুব ছোট (< ৩০ ট্রেড), ফল নির্ভরযোগ্য নয়।"
                : "Sample size is small (< 30 trades); results may be unreliable."}
            </div>
          )}

          {mcResult && (
            <>
              <div className="grouped p-5">
                <h2 className="mb-3 text-[15px] font-semibold">
                  Equity Fan Chart ({mcResult.samplePaths.length} sample paths)
                </h2>
                <FanChart paths={mcResult.samplePaths} />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="Longest Streak (p50 / p95)"
                  value={`${mcResult.longestLossStreak_p50} / ${mcResult.longestLossStreak_p95}`}
                />
                <Stat
                  label="Max Drawdown (p50 / p95)"
                  value={`-${mcResult.maxDrawdown_p50}R / -${mcResult.maxDrawdown_p95}R`}
                  tone="neg"
                />
                <Stat
                  label="Negative Ending %"
                  value={`${mcResult.negativeEndingPct}%`}
                />
                <Stat label="Final R (5th %ile)" value={`${mcResult.finalR_p5}R`} />
                <Stat label="Final R (Median)" value={`${mcResult.finalR_p50}R`} tone="pos" />
                <Stat label="Final R (95th %ile)" value={`${mcResult.finalR_p95}R`} tone="pos" />
              </div>
            </>
          )}

          <p className="rounded-xl border border-[var(--separator)] bg-[var(--surface)] px-4 py-3 text-[12px] text-[var(--label-3)]">
            {locale === "bn"
              ? "এটা ভবিষ্যদ্বাণী নয়। ধরে নেওয়া হয়েছে প্রতিটি ট্রেড স্বাধীন, আর তোমার win rate ও RR ভবিষ্যতেও একই থাকবে। বাস্তবে এর চেয়ে খারাপ হতে পারে।"
              : "This is not a prediction. It assumes independent trades and constant win rate/RR. Real trading can be worse."}
          </p>
        </div>
      )}

      {tab === "psychology" && (
        <div className="space-y-5">
          {/* Emotion vs result */}
          <div className="grouped">
            <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
              {locale === "bn" ? "আবেগ বনাম ফল" : "Emotion vs Result"}
            </div>
            {moodStats.map((m) => (
              <div key={m.id} className="grouped-row">
                <div>
                  <span className="font-medium">{m.label}</span>
                  <span className="ml-2 text-[12px] text-[var(--label-3)] tabular">
                    {m.count} trades
                  </span>
                </div>
                {m.count < 5 ? (
                  <span className="text-[12px] text-[var(--label-3)]">
                    {locale === "bn" ? "যথেষ্ট তথ্য নেই (< ৫)" : "Insufficient data (< 5)"}
                  </span>
                ) : (
                  <div className="flex items-center gap-3 text-[13px] tabular">
                    <span className="text-[var(--label-2)]">Rules {m.rulesPct}%</span>
                    <span
                      className={`font-bold ${
                        m.avgR >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
                      }`}
                    >
                      {m.avgR >= 0 ? `+${m.avgR.toFixed(2)}R` : `${m.avgR.toFixed(2)}R`}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mistake heatmap */}
          <div className="grouped overflow-x-auto p-4">
            <h2 className="mb-3 text-[14px] font-semibold">
              {locale === "bn" ? "ভুলের হিটম্যাপ (বার অনুযায়ী)" : "Mistake Heatmap (by Day)"}
            </h2>
            <table className="w-full min-w-[460px] text-left text-[13px]">
              <thead>
                <tr className="text-[var(--label-3)]">
                  <th className="pb-2 font-medium">Tag</th>
                  {DAY_NAMES.map((d) => (
                    <th key={d} className="pb-2 text-center font-medium">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MISTAKE_TAGS.map((tag) => {
                  const row = heatmap[tag] ?? [0, 0, 0, 0, 0, 0, 0];
                  return (
                    <tr key={tag} className="border-t border-[var(--separator)]">
                      <td className="py-2 pr-2 font-medium">{tag}</td>
                      {row.map((count, i) => (
                        <td key={i} className="p-1 text-center">
                          <span
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[12px] font-semibold tabular"
                            style={{
                              background:
                                count === 0
                                  ? "var(--surface-2)"
                                  : `rgba(255, 69, 58, ${Math.min(0.75, 0.2 + count * 0.2)})`,
                              color: count === 0 ? "var(--label-3)" : "#ffffff",
                            }}
                          >
                            {count || "·"}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "pos" | "neg";
}) {
  return (
    <div className="grouped p-4">
      <div className="text-[12px] text-[var(--label-3)]">{label}</div>
      <div
        className={`mt-1 text-[22px] font-bold tabular ${
          tone === "pos"
            ? "text-[var(--positive)]"
            : tone === "neg"
              ? "text-[var(--negative)]"
              : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function MiniField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[12px] text-[var(--label-2)]">{label}</label>
      <input
        type="number"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field h-10 text-[14px] tabular"
      />
    </div>
  );
}

function EquityChart({ values }: { values: number[] }) {
  const w = 600;
  const h = 180;
  const pad = 12;
  const all = [0, ...values];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const range = Math.max(1, max - min);

  const pts = all.map((v, i) => {
    const x = pad + (i / Math.max(1, all.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  });
  const zeroY = h - pad - ((0 - min) / range) * (h - pad * 2);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full">
      <line
        x1={pad}
        y1={zeroY}
        x2={w - pad}
        y2={zeroY}
        stroke="var(--separator)"
        strokeDasharray="4 4"
      />
      <polyline
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(" ")}
      />
    </svg>
  );
}

function FanChart({ paths }: { paths: number[][] }) {
  const w = 600;
  const h = 200;
  const pad = 12;
  const flat = paths.flat();
  const min = Math.min(0, ...flat);
  const max = Math.max(1, ...flat);
  const range = Math.max(1, max - min);
  const len = Math.max(2, paths[0]?.length ?? 2);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-48 w-full">
      {paths.map((path, idx) => {
        const pts = path
          .map((v, i) => {
            const x = pad + (i / (len - 1)) * (w - pad * 2);
            const y = h - pad - ((v - min) / range) * (h - pad * 2);
            return `${x},${y}`;
          })
          .join(" ");
        return (
          <polyline
            key={idx}
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            points={pts}
          />
        );
      })}
    </svg>
  );
}

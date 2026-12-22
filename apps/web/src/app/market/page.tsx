"use client";

import { Activity, Info } from "lucide-react";
import { useState } from "react";
import { calculatePositionSize } from "@bounty/shared";
import { CustomSelect } from "@/components/ui/custom-select";
import { useAppLocale } from "@/components/providers";

const PAIRS = ["EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD", "XAUUSD", "DXY"] as const;

// Typical directional reference matrix (Day 106 educational concept)
const CORR: Record<string, Record<string, number>> = {
  EURUSD: { EURUSD: 1, GBPUSD: 0.85, USDJPY: -0.55, USDCHF: -0.92, AUDUSD: 0.72, XAUUSD: 0.65, DXY: -0.96 },
  GBPUSD: { EURUSD: 0.85, GBPUSD: 1, USDJPY: -0.45, USDCHF: -0.78, AUDUSD: 0.68, XAUUSD: 0.58, DXY: -0.82 },
  USDJPY: { EURUSD: -0.55, GBPUSD: -0.45, USDJPY: 1, USDCHF: 0.62, AUDUSD: -0.4, XAUUSD: -0.52, DXY: 0.68 },
  USDCHF: { EURUSD: -0.92, GBPUSD: -0.78, USDJPY: 0.62, USDCHF: 1, AUDUSD: -0.65, XAUUSD: -0.6, DXY: 0.91 },
  AUDUSD: { EURUSD: 0.72, GBPUSD: 0.68, USDJPY: -0.4, USDCHF: -0.65, AUDUSD: 1, XAUUSD: 0.74, DXY: -0.75 },
  XAUUSD: { EURUSD: 0.65, GBPUSD: 0.58, USDJPY: -0.52, USDCHF: -0.6, AUDUSD: 0.74, XAUUSD: 1, DXY: -0.72 },
  DXY: { EURUSD: -0.96, GBPUSD: -0.82, USDJPY: 0.68, USDCHF: 0.91, AUDUSD: -0.75, XAUUSD: -0.72, DXY: 1 },
};

export default function MarketPage() {
  const { locale } = useAppLocale();
  const [pair, setPair] = useState("EURUSD");
  const [atrPips, setAtrPips] = useState("12");
  const [multiplier, setMultiplier] = useState("1.5");
  const [balance, setBalance] = useState("1000");
  const [riskPct, setRiskPct] = useState("1");

  const slPips = Math.max(1, Number(atrPips) * Number(multiplier));
  const pos = calculatePositionSize({
    balance: Math.max(1, Number(balance)),
    riskPct: Math.max(0.1, Number(riskPct)),
    slPips,
    pipValuePerLot: 10,
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
          Phase 7 · Market Tools
        </span>
        <h1 className="mt-2 text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "ATR ও Correlation Matrix" : "Market Data & ATR"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "Day 34 (ATR SL হিসাব) এবং Day 106 (pair correlation)। শুধু হিসাব, পরামর্শ নয়।"
            : "Day 34 (ATR SL sizing) and Day 106 (correlation matrix). Calculation only, not advice."}
        </p>
      </div>

      {/* ATR SL Calculator (Day 34) */}
      <section className="grouped space-y-4 p-5">
        <div className="flex items-center gap-2 text-[16px] font-semibold">
          <Activity size={18} className="text-[var(--accent)]" />
          <span>{locale === "bn" ? "ATR Stop Loss হিসাব (Day 34)" : "ATR Stop Loss Helper (Day 34)"}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[12px] text-[var(--label-2)]">Pair</label>
            <input
              type="text"
              value={pair}
              onChange={(e) => setPair(e.target.value.toUpperCase())}
              className="input-field h-10 text-[14px] uppercase tabular"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[var(--label-2)]">ATR (14) pips</label>
            <input
              type="number"
              step="0.5"
              value={atrPips}
              onChange={(e) => setAtrPips(e.target.value)}
              className="input-field h-10 text-[14px] tabular"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[var(--label-2)]">Multiplier</label>
            <CustomSelect
              value={multiplier}
              onChange={setMultiplier}
              options={[
                { value: "1", label: "1.0 × ATR" },
                { value: "1.5", label: "1.5 × ATR" },
                { value: "2", label: "2.0 × ATR" },
              ]}
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[var(--label-2)]">Balance ($)</label>
            <input
              type="number"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="input-field h-10 text-[14px] tabular"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[var(--label-2)]">Risk (%)</label>
            <input
              type="number"
              step="0.1"
              value={riskPct}
              onChange={(e) => setRiskPct(e.target.value)}
              className="input-field h-10 text-[14px] tabular"
            />
          </div>
        </div>

        <div className="grid gap-3 rounded-xl bg-[var(--surface-2)] p-4 sm:grid-cols-3">
          <div>
            <div className="text-[12px] text-[var(--label-3)]">Suggested SL distance</div>
            <div className="mt-1 text-[22px] font-bold tabular">{slPips.toFixed(1)} pips</div>
          </div>
          <div>
            <div className="text-[12px] text-[var(--label-3)]">Risk amount</div>
            <div className="mt-1 text-[22px] font-bold tabular">${pos.riskAmount}</div>
          </div>
          <div>
            <div className="text-[12px] text-[var(--label-3)]">Calculated lot ({pair})</div>
            <div className="mt-1 text-[22px] font-bold tabular text-[var(--accent)]">
              {pos.lots} lot
            </div>
          </div>
        </div>
      </section>

      {/* Correlation Matrix (Day 106) */}
      <section className="grouped overflow-x-auto p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold">
            {locale === "bn" ? "Currency Correlation Matrix (Day 106)" : "Currency Correlation Matrix (Day 106)"}
          </h2>
          <span className="text-[12px] text-[var(--label-3)]">Reference values</span>
        </div>

        <table className="w-full min-w-[540px] text-center text-[12px] tabular">
          <thead>
            <tr className="text-[var(--label-3)]">
              <th className="pb-2 text-left font-medium">Pair</th>
              {PAIRS.map((p) => (
                <th key={p} className="pb-2 font-medium">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PAIRS.map((row) => (
              <tr key={row} className="border-t border-[var(--separator)]">
                <td className="py-2 text-left font-semibold">{row}</td>
                {PAIRS.map((col) => {
                  const val = CORR[row]?.[col] ?? 0;
                  const bg =
                    row === col
                      ? "var(--surface-2)"
                      : val >= 0.7
                        ? "rgba(48, 209, 88, 0.25)"
                        : val <= -0.7
                          ? "rgba(255, 69, 58, 0.25)"
                          : "var(--surface-2)";
                  return (
                    <td key={col} className="p-1">
                      <span
                        className="inline-flex h-8 w-full items-center justify-center rounded-lg font-medium"
                        style={{ background: bg }}
                      >
                        {val.toFixed(2)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--surface-2)]/70 p-3 text-[12px] text-[var(--label-2)]">
          <Info size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" />
          <p>
            {locale === "bn"
              ? "EURUSD ও GBPUSD সাধারণত একসাথে চলে (+0.85) — দুটোতে একই দিকে trade করলে ঝুঁকি প্রায় দ্বিগুণ হয়। DXY উঠলে EURUSD সাধারণত নামে (−0.96)।"
              : "EURUSD and GBPUSD tend to move together (+0.85) — trading both in the same direction roughly doubles correlated risk. DXY and EURUSD move inversely (−0.96)."}
          </p>
        </div>
      </section>
    </div>
  );
}

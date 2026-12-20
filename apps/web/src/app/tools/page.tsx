"use client";

import { useState } from "react";
import {
  calculateBreakevenWinRate,
  calculateDrawdownRecoveryPct,
  calculateExpectancyR,
  calculateMargin,
  calculatePositionSize,
  calculateRiskReward,
} from "@bounty/shared";
import { useAppLocale } from "@/components/providers";

type CalcTab = "position" | "margin" | "rr" | "expectancy" | "drawdown" | "limits";

export default function ToolsPage() {
  const { locale } = useAppLocale();
  const [tab, setTab] = useState<CalcTab>("position");
  const [quizMode, setQuizMode] = useState(false);
  const [guess, setGuess] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);

  // Inputs
  const [balance, setBalance] = useState("1000");
  const [riskPct, setRiskPct] = useState("1");
  const [slPips, setSlPips] = useState("20");
  const [pipValue, setPipValue] = useState("10");

  const [lots, setLots] = useState("0.5");
  const [price, setPrice] = useState("1.20");
  const [leverage, setLeverage] = useState("200");

  const [entry, setEntry] = useState("1.1000");
  const [sl, setSl] = useState("1.0980");
  const [tp, setTp] = useState("1.1040");

  const [winRate, setWinRate] = useState("40");
  const [avgWinR, setAvgWinR] = useState("2");
  const [avgLossR, setAvgLossR] = useState("1");

  const [drawdown, setDrawdown] = useState("20");

  const [dailyLimitPct, setDailyLimitPct] = useState("2");
  const [weeklyLimitPct, setWeeklyLimitPct] = useState("5");

  const tabs: { id: CalcTab; label: string }[] = [
    { id: "position", label: "Position Size" },
    { id: "margin", label: "Margin" },
    { id: "rr", label: "RR & BE" },
    { id: "expectancy", label: "Expectancy" },
    { id: "drawdown", label: "Drawdown" },
    { id: "limits", label: "Loss Limits" },
  ];

  let mainResult = "—";
  let formula = "";
  let numericAnswer = 0;

  try {
    if (tab === "position") {
      const r = calculatePositionSize({
        balance: Number(balance),
        riskPct: Number(riskPct),
        slPips: Number(slPips),
        pipValuePerLot: Number(pipValue),
      });
      numericAnswer = r.lots;
      mainResult = `${r.lots} lot ($${r.riskAmount} risk)`;
      formula = "lot = riskAmount ÷ (SL pips × pip value per lot)";
    } else if (tab === "margin") {
      const m = calculateMargin({
        lots: Number(lots),
        price: Number(price),
        leverage: Number(leverage),
      });
      numericAnswer = m;
      mainResult = `$${m}`;
      formula = "margin = (lots × 100,000 × price) ÷ leverage";
    } else if (tab === "rr") {
      const rr = calculateRiskReward({
        entry: Number(entry),
        sl: Number(sl),
        tp: Number(tp),
      });
      const be = calculateBreakevenWinRate(rr);
      numericAnswer = rr;
      mainResult = `1:${rr} · BE ${be}%`;
      formula = "breakeven win rate = 1 ÷ (1 + RR)";
    } else if (tab === "expectancy") {
      const exp = calculateExpectancyR({
        winRatePct: Number(winRate),
        avgWinR: Number(avgWinR),
        avgLossR: Number(avgLossR),
      });
      numericAnswer = exp;
      mainResult = `${exp >= 0 ? `+${exp}` : exp}R`;
      formula = "E(R) = win% × avgWinR − loss% × avgLossR";
    } else if (tab === "drawdown") {
      const rec = calculateDrawdownRecoveryPct(Number(drawdown));
      numericAnswer = rec;
      mainResult = `${rec}%`;
      formula = "recovery = d ÷ (1 − d)";
    } else if (tab === "limits") {
      const bal = Number(balance);
      const dAmt = (bal * Number(dailyLimitPct)) / 100;
      const wAmt = (bal * Number(weeklyLimitPct)) / 100;
      numericAnswer = dAmt;
      mainResult = `Daily $${dAmt.toFixed(2)} · Weekly $${wAmt.toFixed(2)}`;
      formula = "limit ($) = balance × limit%";
    }
  } catch {
    mainResult = "Invalid input";
  }

  function handleCheckGuess() {
    const g = Number(guess);
    if (Number.isNaN(g)) {
      setChecked(false);
      return;
    }
    setChecked(Math.abs(g - numericAnswer) <= 0.05);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
            {locale === "bn" ? "অটো ক্যালকুলেটর" : "Calculators"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? "সব সূত্র packages/shared থেকে টেস্ট করা।"
              : "Powered by unit-tested pure formulas in @bounty/shared."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setQuizMode((q) => !q);
            setGuess("");
            setChecked(null);
          }}
          className={quizMode ? "btn-primary h-10 text-[13px]" : "btn-secondary h-10 text-[13px]"}
        >
          {locale === "bn" ? "নিজে হিসাব করো, তারপর মিলাও" : "Try it yourself first"}
        </button>
      </div>

      {/* Segmented tabs */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[var(--separator)] bg-[var(--surface)] p-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setGuess("");
              setChecked(null);
            }}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${
              tab === item.id
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Result card */}
      <div className="grouped p-6 text-center">
        {quizMode && checked === null ? (
          <div className="space-y-3">
            <div className="text-[14px] text-[var(--label-2)]">
              {locale === "bn"
                ? "আগে নিজে হিসাব করে উত্তর বসাও, তারপর মিলাও:"
                : "Enter your calculated answer first, then check:"}
            </div>
            <div className="mx-auto flex max-w-xs gap-2">
              <input
                type="number"
                step="any"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Your answer"
                className="input-field tabular"
              />
              <button type="button" onClick={handleCheckGuess} className="btn-primary shrink-0">
                Check
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="text-[32px] font-bold tracking-tight tabular md:text-[38px]">
              {mainResult}
            </div>
            {quizMode && checked !== null && (
              <p
                className={`mt-2 text-[14px] font-medium ${
                  checked ? "text-[var(--positive)]" : "text-[var(--caution)]"
                }`}
              >
                {checked
                  ? locale === "bn"
                    ? "সঠিক হিসাব! 👍"
                    : "Exact match!"
                  : locale === "bn"
                    ? `তোমার উত্তর ছিল ${guess}, সঠিক উত্তর ${numericAnswer}`
                    : `Your guess was ${guess}, exact answer is ${numericAnswer}`}
              </p>
            )}
          </>
        )}
        <p className="mt-2 text-[12px] text-[var(--label-3)] tabular">{formula}</p>
      </div>

      {/* Inputs */}
      <div className="grouped grid gap-4 p-5 sm:grid-cols-2">
        {tab === "position" && (
          <>
            <Field label="Account Balance ($)" value={balance} onChange={setBalance} />
            <Field label="Risk (%)" value={riskPct} onChange={setRiskPct} />
            <Field label="Stop Loss (pips)" value={slPips} onChange={setSlPips} />
            <Field label="Pip value / lot ($)" value={pipValue} onChange={setPipValue} />
          </>
        )}
        {tab === "margin" && (
          <>
            <Field label="Lot size" value={lots} onChange={setLots} />
            <Field label="Price" value={price} onChange={setPrice} />
            <Field label="Leverage (1:X)" value={leverage} onChange={setLeverage} />
          </>
        )}
        {tab === "rr" && (
          <>
            <Field label="Entry" value={entry} onChange={setEntry} />
            <Field label="Stop Loss" value={sl} onChange={setSl} />
            <Field label="Take Profit" value={tp} onChange={setTp} />
          </>
        )}
        {tab === "expectancy" && (
          <>
            <Field label="Win Rate (%)" value={winRate} onChange={setWinRate} />
            <Field label="Average Win (R)" value={avgWinR} onChange={setAvgWinR} />
            <Field label="Average Loss (R)" value={avgLossR} onChange={setAvgLossR} />
          </>
        )}
        {tab === "drawdown" && (
          <Field label="Drawdown (%)" value={drawdown} onChange={setDrawdown} />
        )}
        {tab === "limits" && (
          <>
            <Field label="Account Balance ($)" value={balance} onChange={setBalance} />
            <Field label="Daily Limit (%)" value={dailyLimitPct} onChange={setDailyLimitPct} />
            <Field label="Weekly Limit (%)" value={weeklyLimitPct} onChange={setWeeklyLimitPct} />
          </>
        )}
      </div>
    </div>
  );
}

function Field({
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
      <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">{label}</label>
      <input
        type="number"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field tabular"
      />
    </div>
  );
}

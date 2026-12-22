"use client";

import { AlertTriangle, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { calculateBreakevenWinRate, calculateExpectancyR } from "@bounty/shared";
import { useAppLocale } from "@/components/providers";

type MarketMode = "forex" | "binary";

interface MilestoneRow {
  label: string;
  balance: number;
  riskPerTradeUsd: number;
  estTrades: number;
  estDays: number;
}

export default function RiskPlanPage() {
  const { locale } = useAppLocale();
  const [mode, setMode] = useState<MarketMode>("forex");

  // Shared inputs
  const [balance, setBalance] = useState("50");
  const [target, setTarget] = useState("500");
  const [winsOutOf10, setWinsOutOf10] = useState("6");
  const [riskPct, setRiskPct] = useState("2");
  const [dailyLossLimitPct, setDailyLossLimitPct] = useState("4");
  const [tradesPerDay, setTradesPerDay] = useState("2");

  // Forex-specific
  const [rr, setRr] = useState("2");

  // Binary-specific
  const [payoutPct, setPayoutPct] = useState("85");
  const [dailyProfitTargetPct, setDailyProfitTargetPct] = useState("10");

  const forexCalc = useMemo(() => {
    const startBal = Math.max(1, Number(balance) || 50);
    const goalBal = Math.max(startBal + 1, Number(target) || 500);
    const winPct = Math.min(95, Math.max(5, (Number(winsOutOf10) || 6) * 10));
    const rrNum = Math.max(0.5, Number(rr) || 2);
    const rPct = Math.min(20, Math.max(0.25, Number(riskPct) || 2));
    const dLossPct = Math.min(50, Math.max(rPct, Number(dailyLossLimitPct) || 4));
    const tpd = Math.min(20, Math.max(1, Math.round(Number(tradesPerDay) || 2)));

    const expectancyR = calculateExpectancyR({
      winRatePct: winPct,
      avgWinR: rrNum,
      avgLossR: 1,
    });
    const breakevenWr = calculateBreakevenWinRate(rrNum);
    const riskUsd = (startBal * rPct) / 100;
    const maxSafeTradesPerDay = Math.max(1, Math.floor(dLossPct / rPct));
    const expectedPctPerTrade = expectancyR * rPct;

    const growthFactorPerTrade = 1 + expectedPctPerTrade / 100;
    const tradesNeeded =
      expectedPctPerTrade > 0
        ? Math.ceil(Math.log(goalBal / startBal) / Math.log(growthFactorPerTrade))
        : null;
    const daysNeeded = tradesNeeded ? Math.ceil(tradesNeeded / tpd) : null;

    const after5Losses = startBal * Math.pow(1 - rPct / 100, 5);
    const after10Losses = startBal * Math.pow(1 - rPct / 100, 10);

    const ratios = [0.15, 0.35, 0.65, 1];
    const milestones: MilestoneRow[] = ratios
      .map((f, idx) => {
        const mBal = Math.round(startBal + (goalBal - startBal) * f);
        const mTrades =
          expectedPctPerTrade > 0
            ? Math.ceil(Math.log(mBal / startBal) / Math.log(growthFactorPerTrade))
            : 0;
        return {
          label: f === 1 ? "Final Target" : `Step ${idx + 1}`,
          balance: mBal,
          riskPerTradeUsd: (mBal * rPct) / 100,
          estTrades: mTrades,
          estDays: Math.ceil(mTrades / tpd),
        };
      })
      .filter((m) => m.balance > startBal);

    return {
      startBal,
      goalBal,
      winPct,
      rrNum,
      rPct,
      dLossPct,
      tpd,
      expectancyR,
      breakevenWr,
      riskUsd,
      maxSafeTradesPerDay,
      tradesNeeded,
      daysNeeded,
      after5Losses,
      after10Losses,
      milestones,
    };
  }, [balance, target, winsOutOf10, rr, riskPct, dailyLossLimitPct, tradesPerDay]);

  const binaryCalc = useMemo(() => {
    const startBal = Math.max(1, Number(balance) || 50);
    const goalBal = Math.max(startBal + 1, Number(target) || 500);
    const winProb = Math.min(0.95, Math.max(0.05, (Number(winsOutOf10) || 6) / 10));
    const winPct = Math.round(winProb * 100);
    const payout = Math.min(100, Math.max(50, Number(payoutPct) || 85));
    const rPct = Math.min(20, Math.max(0.5, Number(riskPct) || 2));
    const dLossPct = Math.min(50, Math.max(rPct, Number(dailyLossLimitPct) || 4));
    const dProfitPct = Math.min(100, Math.max(rPct, Number(dailyProfitTargetPct) || 10));
    const tpd = Math.min(30, Math.max(1, Math.round(Number(tradesPerDay) || 5)));

    // Binary breakeven WR = 100 / (100 + payout)
    const breakevenWr = Number(((100 / (100 + payout)) * 100).toFixed(1));
    const stakeUsd = (startBal * rPct) / 100;
    const winProfitUsd = stakeUsd * (payout / 100);
    const expectedPctPerTrade =
      rPct * (winProb * (payout / 100) - (1 - winProb));

    const maxLossesPerDay = Math.max(1, Math.floor(dLossPct / rPct));
    const dailyStopLossUsd = (startBal * dLossPct) / 100;
    const dailyTargetUsd = (startBal * dProfitPct) / 100;

    const growthFactorPerTrade = 1 + expectedPctPerTrade / 100;
    const tradesNeeded =
      expectedPctPerTrade > 0
        ? Math.ceil(Math.log(goalBal / startBal) / Math.log(growthFactorPerTrade))
        : null;
    const daysNeeded = tradesNeeded ? Math.ceil(tradesNeeded / tpd) : null;

    const after5Losses = startBal * Math.pow(1 - rPct / 100, 5);
    const after10Losses = startBal * Math.pow(1 - rPct / 100, 10);

    const ratios = [0.15, 0.35, 0.65, 1];
    const milestones: MilestoneRow[] = ratios
      .map((f, idx) => {
        const mBal = Math.round(startBal + (goalBal - startBal) * f);
        const mTrades =
          expectedPctPerTrade > 0
            ? Math.ceil(Math.log(mBal / startBal) / Math.log(growthFactorPerTrade))
            : 0;
        return {
          label: f === 1 ? "Final Target" : `Step ${idx + 1}`,
          balance: mBal,
          riskPerTradeUsd: (mBal * rPct) / 100,
          estTrades: mTrades,
          estDays: Math.ceil(mTrades / tpd),
        };
      })
      .filter((m) => m.balance > startBal);

    return {
      startBal,
      goalBal,
      winPct,
      payout,
      rPct,
      dLossPct,
      dProfitPct,
      tpd,
      breakevenWr,
      stakeUsd,
      winProfitUsd,
      expectedPctPerTrade,
      maxLossesPerDay,
      dailyStopLossUsd,
      dailyTargetUsd,
      tradesNeeded,
      daysNeeded,
      after5Losses,
      after10Losses,
      milestones,
    };
  }, [
    balance,
    target,
    winsOutOf10,
    payoutPct,
    riskPct,
    dailyLossLimitPct,
    dailyProfitTargetPct,
    tradesPerDay,
  ]);

  const active = mode === "forex" ? forexCalc : binaryCalc;
  const highRisk = active.rPct > 2;
  const belowBreakeven =
    mode === "binary"
      ? binaryCalc.winPct <= binaryCalc.breakevenWr
      : forexCalc.winPct <= forexCalc.breakevenWr;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
            <TrendingUp size={13} />
            Money &amp; Risk Management
          </span>
          <h1 className="mt-2 text-[30px] font-bold tracking-tight">
            {locale === "bn"
              ? "মানি ম্যানেজমেন্ট ও গ্রোথ প্ল্যান"
              : "Money Management & Growth Plan"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {mode === "forex"
              ? locale === "bn"
                ? "Forex: Risk:Reward ও % রিস্ক অনুযায়ী নিরাপদ ট্রেডিং প্ল্যান।"
                : "Forex: Safe position risk, daily cap & compounding milestones."
              : locale === "bn"
                ? "Binary: Payout %, ফ্ল্যাট স্টেক ও Daily Stop-Win / Stop-Loss প্ল্যান।"
                : "Binary: Payout %, flat stake sizing & daily stop-win/stop-loss plan."}
          </p>
        </div>

        {/* Clean 2-tab Apple segmented control */}
        <div className="flex rounded-[12px] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => setMode("forex")}
            className={`no-focus-ring rounded-[9px] px-4 py-1.5 text-[13.5px] font-semibold transition ${
              mode === "forex"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            Forex Plan
          </button>
          <button
            type="button"
            onClick={() => setMode("binary")}
            className={`no-focus-ring rounded-[9px] px-4 py-1.5 text-[13.5px] font-semibold transition ${
              mode === "binary"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            Binary Plan
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="grouped grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <NumField label="শুরুর Balance ($)" value={balance} onChange={setBalance} />
        <NumField label="Target Balance ($)" value={target} onChange={setTarget} />
        <NumField label="১০টার মধ্যে কয়টা win?" value={winsOutOf10} onChange={setWinsOutOf10} />
        {mode === "forex" ? (
          <NumField label="Risk:Reward (1:X)" value={rr} onChange={setRr} />
        ) : (
          <NumField label="Broker Payout (%)" value={payoutPct} onChange={setPayoutPct} />
        )}
        <NumField
          label={mode === "forex" ? "Risk per trade (%)" : "Stake per trade (%)"}
          value={riskPct}
          onChange={setRiskPct}
        />
        <NumField label="Daily stop-loss (%)" value={dailyLossLimitPct} onChange={setDailyLossLimitPct} />
        {mode === "binary" && (
          <NumField label="Daily profit target (%)" value={dailyProfitTargetPct} onChange={setDailyProfitTargetPct} />
        )}
        <NumField label="দিনে ট্রেড সংখ্যা" value={tradesPerDay} onChange={setTradesPerDay} />
      </div>

      {highRisk && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>
            প্রতি ট্রেডে {active.rPct}% রিস্ক বেশি। একাউন্ট নিরাপদ রাখতে ১%–২% (সর্বোচ্চ ৩%) ব্যবহার করা ভালো।
          </span>
        </div>
      )}

      {belowBreakeven && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--negative-soft)] px-4 py-3 text-[13px] text-[var(--negative)]">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>
            {mode === "binary"
              ? `${binaryCalc.payout}% payout-এ breakeven win rate হলো ${binaryCalc.breakevenWr}%। বর্তমান win rate (${binaryCalc.winPct}%) এর নিচে থাকায় আগে ডেমোতে accuracy বাড়াও।`
              : `1:${forexCalc.rrNum} RR-এ breakeven win rate হলো ${forexCalc.breakevenWr}%। বর্তমান win rate এর নিচে থাকায় Expectancy নেগেটিভ।`}
          </span>
        </div>
      )}

      {/* Key Recommendation Cards */}
      {mode === "forex" ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">প্রতি ট্রেডে নিরাপদ রিস্ক</div>
            <div className="mt-1 text-[24px] font-bold tabular text-[var(--accent)]">
              ${forexCalc.riskUsd.toFixed(2)}
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              {forexCalc.rPct}% of ${forexCalc.startBal}
            </div>
          </div>

          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">দিনে সর্বোচ্চ নিরাপদ ট্রেড</div>
            <div className="mt-1 text-[24px] font-bold tabular text-[var(--accent)]">
              {forexCalc.maxSafeTradesPerDay}টি
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              Daily limit {forexCalc.dLossPct}% অনুযায়ী
            </div>
          </div>

          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">Expectancy (প্রতি ট্রেড)</div>
            <div
              className={`mt-1 text-[24px] font-bold tabular ${
                forexCalc.expectancyR >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
              }`}
            >
              {forexCalc.expectancyR >= 0 ? `+${forexCalc.expectancyR}R` : `${forexCalc.expectancyR}R`}
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              BE win rate: {forexCalc.breakevenWr}%
            </div>
          </div>

          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">লক্ষ্যে পৌঁছাতে আনুমানিক</div>
            <div className="mt-1 text-[24px] font-bold tabular text-[var(--caution)]">
              {forexCalc.daysNeeded ? `${forexCalc.daysNeeded} দিন` : "—"}
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              {forexCalc.tradesNeeded ? `~${forexCalc.tradesNeeded} ট্রেড` : "Expectancy negative"}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">প্রতি ট্রেডে Stake (Flat)</div>
            <div className="mt-1 text-[24px] font-bold tabular text-[var(--accent)]">
              ${binaryCalc.stakeUsd.toFixed(2)}
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              Win-এ লাভ +${binaryCalc.winProfitUsd.toFixed(2)} ({binaryCalc.payout}%)
            </div>
          </div>

          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">Daily Stop-Loss / Target</div>
            <div className="mt-1 text-[22px] font-bold tabular">
              <span className="text-[var(--negative)]">-${binaryCalc.dailyStopLossUsd.toFixed(2)}</span>
              {" / "}
              <span className="text-[var(--positive)]">+${binaryCalc.dailyTargetUsd.toFixed(2)}</span>
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              টানা {binaryCalc.maxLossesPerDay} হারলে সেদিন বন্ধ
            </div>
          </div>

          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">Breakeven Win Rate</div>
            <div className="mt-1 text-[24px] font-bold tabular text-[var(--positive)]">
              {binaryCalc.breakevenWr}%
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              তোমার Win Rate: {binaryCalc.winPct}%
            </div>
          </div>

          <div className="grouped p-4">
            <div className="text-[12px] text-[var(--label-3)]">লক্ষ্যে পৌঁছাতে আনুমানিক</div>
            <div className="mt-1 text-[24px] font-bold tabular text-[var(--caution)]">
              {binaryCalc.daysNeeded ? `${binaryCalc.daysNeeded} দিন` : "—"}
            </div>
            <div className="text-[12px] text-[var(--label-2)] tabular">
              {binaryCalc.tradesNeeded ? `~${binaryCalc.tradesNeeded} ট্রেড (EV +${binaryCalc.expectedPctPerTrade.toFixed(2)}%)` : "EV negative"}
            </div>
          </div>
        </div>
      )}

      {/* Survival & Discipline check */}
      <div className="grouped flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck size={22} className="shrink-0 text-[var(--positive)]" />
          <div>
            <div className="text-[15px] font-semibold">ব্যালেন্স সুরক্ষা পরীক্ষা</div>
            <div className="text-[13px] text-[var(--label-2)]">
              টানা ৫টি ট্রেড হারলে থাকবে{" "}
              <strong className="tabular text-[var(--label)]">
                ${active.after5Losses.toFixed(2)}
              </strong>{" "}
              · টানা ১০টি হারলে থাকবে{" "}
              <strong className="tabular text-[var(--label)]">
                ${active.after10Losses.toFixed(2)}
              </strong>
              {mode === "binary" && (
                <span className="block mt-1 text-[var(--caution)]">
                  নিয়ম: কখনো Martingale (হারলে ডাবল) করবে না — সবসময় ফ্ল্যাট স্টেক মেনে চলো।
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Milestones table */}
      {active.milestones.length > 0 && active.tradesNeeded !== null && (
        <div className="grouped overflow-x-auto">
          <div className="flex items-center gap-2 border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
            <Target size={16} className="text-[var(--accent)]" />
            <span>
              {mode === "binary"
                ? "ধাপে ধাপে লক্ষ্যমাত্রা (Binary Compounding)"
                : "ধাপে ধাপে লক্ষ্যমাত্রা (Forex Compounding)"}
            </span>
          </div>
          <table className="w-full min-w-[420px] text-left text-[13px] tabular">
            <thead>
              <tr className="text-[var(--label-3)]">
                <th className="px-4 py-2.5 font-medium">ধাপ</th>
                <th className="px-4 py-2.5 font-medium">ব্যালেন্স</th>
                <th className="px-4 py-2.5 font-medium">
                  {mode === "binary" ? "Stake ($)" : "প্রতি ট্রেডে রিস্ক ($)"}
                </th>
                <th className="px-4 py-2.5 font-medium">আনুমানিক ট্রেড</th>
                <th className="px-4 py-2.5 font-medium">আনুমানিক দিন</th>
              </tr>
            </thead>
            <tbody>
              {active.milestones.map((m) => (
                <tr key={m.label} className="border-t border-[var(--separator)]">
                  <td className="px-4 py-3 font-medium">{m.label}</td>
                  <td className="px-4 py-3 font-bold text-[var(--positive)]">
                    ${m.balance}
                  </td>
                  <td className="px-4 py-3">${m.riskPerTradeUsd.toFixed(2)}</td>
                  <td className="px-4 py-3">~{m.estTrades}</td>
                  <td className="px-4 py-3">~{m.estDays} দিন</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="rounded-xl bg-[var(--surface)] px-4 py-3 text-[12px] text-[var(--label-3)]">
        সতর্কতা: এটি শুধু গাণিতিক উদাহরণ (স্থির win rate ও {mode === "binary" ? "payout" : "RR"} ধরে নেওয়া হয়েছে)। বাস্তব বাজারে লাভ-ক্ষতি ওঠানামা করে এবং এটি কোনো নিশ্চিত লাভের প্রতিশ্রুতি বা আর্থিক পরামর্শ নয়।
      </p>
    </div>
  );
}

function NumField({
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
      <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">{label}</label>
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

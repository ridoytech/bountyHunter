"use client";

import { AlertTriangle, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { calculateBreakevenWinRate, calculateExpectancyR } from "@bounty/shared";
import { useAppLocale } from "@/components/providers";

interface MilestoneRow {
  label: string;
  balance: number;
  riskPerTradeUsd: number;
  estTrades: number;
  estDays: number;
}

export default function RiskPlanPage() {
  const { locale } = useAppLocale();
  const [balance, setBalance] = useState("50");
  const [target, setTarget] = useState("500");
  const [winsOutOf10, setWinsOutOf10] = useState("6");
  const [rr, setRr] = useState("2");
  const [riskPct, setRiskPct] = useState("2");
  const [dailyLossLimitPct, setDailyLossLimitPct] = useState("4");
  const [tradesPerDay, setTradesPerDay] = useState("2");

  const calc = useMemo(() => {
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

    // Compounding simulation to reach goalBal
    const growthFactorPerTrade = 1 + expectedPctPerTrade / 100;
    const tradesNeeded =
      expectedPctPerTrade > 0
        ? Math.ceil(Math.log(goalBal / startBal) / Math.log(growthFactorPerTrade))
        : null;
    const daysNeeded = tradesNeeded ? Math.ceil(tradesNeeded / tpd) : null;

    // 5 consecutive loss survival
    const after5Losses = startBal * Math.pow(1 - rPct / 100, 5);
    const after10Losses = startBal * Math.pow(1 - rPct / 100, 10);

    // Milestones
    const ratios = [0.15, 0.35, 0.65, 1];
    const milestones: MilestoneRow[] = ratios
      .map((f) => {
        const mBal = Math.round(startBal + (goalBal - startBal) * f);
        const mTrades =
          expectedPctPerTrade > 0
            ? Math.ceil(Math.log(mBal / startBal) / Math.log(growthFactorPerTrade))
            : 0;
        return {
          label: f === 1 ? "Final Target" : `Step ${ratios.indexOf(f) + 1}`,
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
      expectedPctPerTrade,
      tradesNeeded,
      daysNeeded,
      after5Losses,
      after10Losses,
      milestones,
    };
  }, [balance, target, winsOutOf10, rr, riskPct, dailyLossLimitPct, tradesPerDay]);

  const highRisk = calc.rPct > 2;

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
          <TrendingUp size={13} />
          Money &amp; Risk Management Plan
        </span>
        <h1 className="mt-2 text-[30px] font-bold tracking-tight">
          {locale === "bn"
            ? `$${calc.startBal} → $${calc.goalBal} মানি ম্যানেজমেন্ট প্ল্যান`
            : `$${calc.startBal} → $${calc.goalBal} Money Plan`}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "ব্যালেন্স নিরাপদ রেখে দিনে কয়টা ট্রেড নিলে এবং কত % রিস্ক নিলে লক্ষ্যে পৌঁছানো সম্ভব — তার গাণিতিক হিসাব।"
            : "Calculate safe risk per trade, daily trade cap, and estimated milestones to reach your target."}
        </p>
      </div>

      {/* Inputs */}
      <div className="grouped grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <NumField label="শুরুর Balance ($)" value={balance} onChange={setBalance} />
        <NumField label="Target Balance ($)" value={target} onChange={setTarget} />
        <NumField label="১০টার মধ্যে কয়টা win?" value={winsOutOf10} onChange={setWinsOutOf10} />
        <NumField label="Risk:Reward (1:X)" value={rr} onChange={setRr} />
        <NumField label="Risk per trade (%)" value={riskPct} onChange={setRiskPct} />
        <NumField label="Daily loss limit (%)" value={dailyLossLimitPct} onChange={setDailyLossLimitPct} />
        <NumField label="দিনে ট্রেড সংখ্যা" value={tradesPerDay} onChange={setTradesPerDay} />
      </div>

      {highRisk && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--caution)]/40 bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>
            প্রতি ট্রেডে {calc.rPct}% রিস্ক বেশি। নিরাপদ থাকার জন্য ১%–২% রিস্ক ব্যবহার করার পরামর্শ দেওয়া হয়।
          </span>
        </div>
      )}

      {/* Key Recommendation Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="grouped border-[var(--accent)]/30 p-4">
          <div className="text-[12px] text-[var(--label-3)]">প্রতি ট্রেডে নিরাপদ রিস্ক</div>
          <div className="mt-1 text-[26px] font-bold tabular text-[var(--accent)]">
            ${calc.riskUsd.toFixed(2)}
          </div>
          <div className="text-[12px] text-[var(--label-2)] tabular">{calc.rPct}% of ${calc.startBal}</div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">দিনে সর্বোচ্চ নিরাপদ ট্রেড</div>
          <div className="mt-1 text-[26px] font-bold tabular text-[var(--info)]">
            {calc.maxSafeTradesPerDay}টি
          </div>
          <div className="text-[12px] text-[var(--label-2)] tabular">
            Daily limit {calc.dLossPct}% অনুযায়ী
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">Expectancy (প্রতি ট্রেড)</div>
          <div
            className={`mt-1 text-[26px] font-bold tabular ${
              calc.expectancyR >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
            }`}
          >
            {calc.expectancyR >= 0 ? `+${calc.expectancyR}R` : `${calc.expectancyR}R`}
          </div>
          <div className="text-[12px] text-[var(--label-2)] tabular">
            BE win rate: {calc.breakevenWr}%
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-3)]">লক্ষ্যে পৌঁছাতে আনুমানিক</div>
          <div className="mt-1 text-[26px] font-bold tabular text-[var(--caution)]">
            {calc.daysNeeded ? `${calc.daysNeeded} দিন` : "অসম্ভব"}
          </div>
          <div className="text-[12px] text-[var(--label-2)] tabular">
            {calc.tradesNeeded ? `~${calc.tradesNeeded} ট্রেড (compounding)` : "Expectancy negative"}
          </div>
        </div>
      </div>

      {/* Survival check */}
      <div className="grouped flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck size={22} className="text-[var(--positive)]" />
          <div>
            <div className="text-[15px] font-semibold">ব্যালেন্স সুরক্ষা পরীক্ষা</div>
            <div className="text-[13px] text-[var(--label-2)]">
              টানা ৫টি ট্রেড হারলে থাকবে{" "}
              <strong className="tabular text-[var(--label)]">
                ${calc.after5Losses.toFixed(2)}
              </strong>{" "}
              · টানা ১০টি হারলে থাকবে{" "}
              <strong className="tabular text-[var(--label)]">
                ${calc.after10Losses.toFixed(2)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones table */}
      {calc.expectancyR > 0 && (
        <div className="grouped overflow-x-auto">
          <div className="flex items-center gap-2 border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
            <Target size={16} className="text-[var(--accent)]" />
            <span>ধাপে ধাপে লক্ষ্যমাত্রা (Compounding Roadmap)</span>
          </div>
          <table className="w-full min-w-[420px] text-left text-[13px] tabular">
            <thead>
              <tr className="text-[var(--label-3)]">
                <th className="px-4 py-2.5 font-medium">ধাপ</th>
                <th className="px-4 py-2.5 font-medium">ব্যালেন্স</th>
                <th className="px-4 py-2.5 font-medium">প্রতি ট্রেডে রিস্ক ($)</th>
                <th className="px-4 py-2.5 font-medium">আনুমানিক ট্রেড</th>
                <th className="px-4 py-2.5 font-medium">আনুমানিক দিন</th>
              </tr>
            </thead>
            <tbody>
              {calc.milestones.map((m) => (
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

      <p className="rounded-xl border border-[var(--separator)] bg-[var(--surface)] px-4 py-3 text-[12px] text-[var(--label-3)]">
        সতর্কতা: এটি শুধু গাণিতিক উদাহরণ (স্থির win rate ও RR ধরে নেওয়া হয়েছে)। বাস্তব বাজারে লাভ-ক্ষতি ওঠানামা করে এবং এটি কোনো নিশ্চিত লাভের প্রতিশ্রুতি বা আর্থিক পরামর্শ নয়।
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

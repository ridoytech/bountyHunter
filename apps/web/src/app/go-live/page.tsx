"use client";

import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { useEffect, useState } from "react";
import { calculateBacktestMetrics } from "@bounty/shared";
import { loadTrades } from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

interface GoLiveState {
  legal: boolean;
  legalNote: string;
  affordLoss: boolean;
  smallLot: boolean;
  smallLotNote: string;
}

const KEY = "bh-golive-v1";

export default function GoLivePage() {
  const { locale } = useAppLocale();
  const [state, setState] = useState<GoLiveState>({
    legal: false,
    legalNote: "",
    affordLoss: false,
    smallLot: false,
    smallLotNote: "",
  });
  const [tradeCount, setTradeCount] = useState(0);
  const [expectancyR, setExpectancyR] = useState(0);
  const [rulePct, setRulePct] = useState(0);
  const [planFrozen, setPlanFrozen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw) as GoLiveState);
      const pv = localStorage.getItem("bh-strategy-versions-v1");
      if (pv) {
        const list = JSON.parse(pv) as { status: string }[];
        setPlanFrozen(list.some((v) => v.status === "frozen"));
      }
    } catch {
      // ignore
    }
    const trades = loadTrades();
    setTradeCount(trades.length);
    const m = calculateBacktestMetrics(trades);
    setExpectancyR(m.expectancyR);
    setRulePct(m.ruleFollowedPct);
  }, []);

  function update(patch: Partial<GoLiveState>) {
    const next = { ...state, ...patch };
    setState(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  const demoPositive = tradeCount >= 30 && expectancyR > 0 && rulePct >= 80;
  const score = [demoPositive, state.legal, state.affordLoss, state.smallLot].filter(
    Boolean,
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "Go-live রিডিনেস স্কোর" : "Go-live Readiness Score"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          Day 139 checklist · {score} / 4 প্রস্তুত
        </p>
      </div>

      {/* Mandatory Bangladesh Legal Warning */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--caution)]/40 bg-[var(--caution-soft)] p-4 text-[13px] text-[var(--caution)]">
        <AlertTriangle size={20} className="mt-0.5 shrink-0" />
        <div>
          <div className="font-semibold">আইনি সতর্কতা (বাংলাদেশ)</div>
          <p className="mt-1 opacity-95">
            বাংলাদেশ ব্যাংকের নিয়মে বিদেশি forex broker-এ টাকা পাঠানো সাধারণত অনুমোদিত নয়। পুরো ২০ সপ্তাহ শেখা ও demo trading। লাইভে টাকা ঢালার আগে নিজে ভালোভাবে যাচাই করো।
          </p>
        </div>
      </div>

      {/* Score hero */}
      <div className="grouped p-6 text-center">
        <div className="text-[40px] font-bold tabular">
          {score} <span className="text-[20px] font-normal text-[var(--label-3)]">/ 4</span>
        </div>
        <p className="mt-2 text-[13px] text-[var(--label-2)]">
          {locale === "bn"
            ? "এটা স্কোর, পরামর্শ নয়। প্রস্তুত না হলে ডেমোতে চালিয়ে যাও, তাড়াহুড়ো নেই।"
            : "This is a readiness score, not advice. Stay on demo until you feel calm and ready."}
        </p>
      </div>

      {/* 4 Core conditions */}
      <div className="grouped">
        <div className="grouped-row items-start">
          <div className="flex items-start gap-3">
            {demoPositive ? (
              <CheckCircle2 size={20} className="mt-0.5 text-[var(--positive)]" />
            ) : (
              <Circle size={20} className="mt-0.5 text-[var(--label-3)]" />
            )}
            <div>
              <div className="font-semibold">১. কমপক্ষে ২–৩ মাস টানা ডেমোতে positive ফল</div>
              <div className="mt-0.5 text-[12px] text-[var(--label-2)] tabular">
                Trades: {tradeCount} · Expectancy: {expectancyR}R · Rules: {rulePct}%
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-[var(--label-3)]">AUTO</span>
        </div>

        <div className="grouped-row flex-col items-start gap-2">
          <label className="flex items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={state.legal}
              onChange={(e) => update({ legal: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>২. আইনি যাচাই সম্পন্ন করেছি</span>
          </label>
          <input
            type="text"
            value={state.legalNote}
            onChange={(e) => update({ legalNote: e.target.value })}
            placeholder="নিজের নোট..."
            className="input-field h-9 text-[13px]"
          />
        </div>

        <div className="grouped-row">
          <label className="flex items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={state.affordLoss}
              onChange={(e) => update({ affordLoss: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>৩. শুধু যে টাকা হারালেও সমস্যা নেই</span>
          </label>
        </div>

        <div className="grouped-row flex-col items-start gap-2">
          <label className="flex items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={state.smallLot}
              onChange={(e) => update({ smallLot: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>৪. প্রথমে খুব ছোট lot-এ শুরু করব</span>
          </label>
          <input
            type="text"
            value={state.smallLotNote}
            onChange={(e) => update({ smallLotNote: e.target.value })}
            placeholder="পরিকল্পিত lot (যেমন 0.01)"
            className="input-field h-9 text-[13px]"
          />
        </div>
      </div>

      {/* Extra informational metrics */}
      <div className="grouped">
        <div className="border-b border-[var(--separator)] px-4 py-3 text-[13px] font-semibold text-[var(--label-2)]">
          অতিরিক্ত তথ্য (শর্ত নয়)
        </div>
        <div className="grouped-row">
          <span>১০০+ ব্যাকটেস্ট ট্রেড</span>
          <span className="tabular text-[var(--label-2)]">{tradeCount}/100</span>
        </div>
        <div className="grouped-row">
          <span>Plan v1.0 ফ্রিজ</span>
          <span className={planFrozen ? "text-[var(--positive)]" : "text-[var(--label-3)]"}>
            {planFrozen ? "হ্যাঁ" : "না"}
          </span>
        </div>
        <div className="grouped-row">
          <span>নিয়ম মানার হার ৯০%+</span>
          <span className="tabular text-[var(--label-2)]">{rulePct}%</span>
        </div>
      </div>
    </div>
  );
}

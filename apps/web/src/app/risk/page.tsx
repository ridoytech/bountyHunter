"use client";

import {
  AlertTriangle,
  CheckCircle2,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Undo2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NumberStepper } from "@/components/ui/number-stepper";
import { useAppLocale } from "@/components/providers";

type MarketMode = "binary" | "forex";

interface SessionTrade {
  num: number;
  stake: number;
  outcome: "win" | "loss";
  pnl: number;
  balanceAfter: number;
  time: string;
}

interface ProjectedStep {
  tradeNum: number;
  stake: number;
  winProfit: number;
  projectedBalance: number;
}

interface SessionState {
  date: string;
  mode: MarketMode;
  startBalance: number;
  targetBalance: number;
  payoutPct: number;
  rr: number;
  winRatePct: number;
  maxDailyTrades: number;
  manualMode: boolean;
  manualStopLoss: number;
  manualStake: number;
  trades: SessionTrade[];
}

const SESSION_KEY = "bh-live-mm-v2";

function getDhakaToday(): { iso: string; label: string } {
  const now = new Date();
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const label = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);
  return { iso, label };
}

function roundQuarter(n: number): number {
  return Math.max(0.5, Math.round(n * 4) / 4);
}

export default function RiskPlanPage() {
  const { locale } = useAppLocale();
  const today = getDhakaToday();

  const [state, setState] = useState<SessionState>({
    date: today.iso,
    mode: "binary",
    startBalance: 15,
    targetBalance: 30,
    payoutPct: 90,
    rr: 2,
    winRatePct: 60,
    maxDailyTrades: 4,
    manualMode: false,
    manualStopLoss: 3,
    manualStake: 1,
    trades: [],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SessionState>;
        if (parsed.date === today.iso) {
          setState((prev) => ({
            ...prev,
            ...parsed,
            maxDailyTrades: Math.min(10, Math.max(1, parsed.maxDailyTrades ?? 4)),
          }));
        }
      }
    } catch {
      // ignore
    }
  }, [today.iso]);

  function update(patch: Partial<SessionState>) {
    setState((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  const currentBalance = useMemo(() => {
    if (state.trades.length === 0) return state.startBalance;
    return state.trades[state.trades.length - 1]!.balanceAfter;
  }, [state.startBalance, state.trades]);

  // AUTO daily stop-loss & stake computed purely from Balance & Target
  const autoPlan = useMemo(() => {
    const startBal = Math.max(1, state.startBalance);
    const goalBal = Math.max(startBal + 1, state.targetBalance);

    // Safe auto daily stop-loss: ~20% for micro accounts (<$30), ~12% for <$100, ~6% for larger
    const slPct = startBal < 30 ? 0.2 : startBal < 100 ? 0.12 : 0.06;
    const autoStopLoss = Number(Math.max(1, roundQuarter(startBal * slPct)).toFixed(2));

    const stopLossAmount = state.manualMode
      ? Math.max(0.5, state.manualStopLoss)
      : autoStopLoss;

    const stopFloor = Number(Math.max(0, startBal - stopLossAmount).toFixed(2));
    const remainingBuffer = Math.max(0, currentBalance - stopFloor);
    const remainingToGoal = Math.max(0, goalBal - currentBalance);

    // Safe auto stake: smooth dynamic % of balance (no weird drop on winning)
    const maxTradesToday = Math.min(10, Math.max(1, state.maxDailyTrades));
    const remainingTradesToday = Math.max(0, maxTradesToday - state.trades.length);

    // Smooth monotonic % formula: ~7% at $15, ~6% at $30, ~5% at $60, ~3.5% at $200+
    const getSmoothCap = (bal: number) =>
      Math.max(0.025, Math.min(0.075, 0.085 - Math.log10(Math.max(10, bal)) * 0.015));

    const byBalance = currentBalance * getSmoothCap(currentBalance);
    const byBuffer = remainingBuffer > 0 ? remainingBuffer / 3.5 : 0.5;
    const autoStake = Math.max(
      0.5,
      Math.min(
        roundQuarter(Math.min(byBalance, byBuffer)),
        remainingBuffer > 0 ? remainingBuffer : 0.5,
      ),
    );

    const nextStake = state.manualMode
      ? Math.max(0.5, Math.min(state.manualStake, remainingBuffer > 0 ? remainingBuffer : state.manualStake))
      : Number(autoStake.toFixed(2));

    const winMultiplier = state.mode === "binary" ? state.payoutPct / 100 : state.rr;
    const winProfit = Number((nextStake * winMultiplier).toFixed(2));

    // Breakeven & Expectancy math
    const winProb = Math.min(0.95, Math.max(0.1, state.winRatePct / 100));
    const breakevenWr = Number(((1 / (1 + winMultiplier)) * 100).toFixed(1));
    const expectedGainPerDollar = winProb * winMultiplier - (1 - winProb);

    // Fastest case: straight consecutive wins (monotonic stake so winning never shrinks stake)
    let simBal = currentBalance;
    let prevProjStake = nextStake;
    let straightWinsNeeded = 0;
    const projectedSteps: ProjectedStep[] = [];
    while (simBal < goalBal && straightWinsNeeded < 60) {
      const rawCapStake = state.manualMode
        ? Math.max(0.5, state.manualStake)
        : Math.max(0.5, roundQuarter(simBal * getSmoothCap(simBal)));
      const s = state.manualMode ? rawCapStake : Math.max(prevProjStake, rawCapStake);
      prevProjStake = s;
      const p = Number((s * winMultiplier).toFixed(2));
      simBal = Number((simBal + p).toFixed(2));
      straightWinsNeeded += 1;
      if (projectedSteps.length < remainingTradesToday) {
        projectedSteps.push({
          tradeNum: state.trades.length + straightWinsNeeded,
          stake: Number(s.toFixed(2)),
          winProfit: p,
          projectedBalance: Math.min(goalBal, simBal),
        });
      }
    }

    const todayQualityTarget =
      projectedSteps.length > 0
        ? projectedSteps[projectedSteps.length - 1]!.projectedBalance
        : currentBalance;

    // Realistic expected trades using user's winRate%
    const stakePctOfBal = currentBalance > 0 ? nextStake / currentBalance : 0.05;
    const expectedGrowthPerTrade = stakePctOfBal * expectedGainPerDollar;
    let estTotalTrades: number | null = null;
    let estWins: number | null = null;
    let estLosses: number | null = null;
    let estDays: number | null = null;

    if (remainingToGoal <= 0) {
      estTotalTrades = 0;
      estWins = 0;
      estLosses = 0;
      estDays = 0;
    } else if (expectedGrowthPerTrade > 0.0005) {
      estTotalTrades = Math.ceil(
        Math.log(goalBal / Math.max(1, currentBalance)) /
          Math.log(1 + expectedGrowthPerTrade),
      );
      estWins = Math.ceil(estTotalTrades * winProb);
      estLosses = Math.max(0, estTotalTrades - estWins);
      estDays = Math.max(1, Math.ceil(estTotalTrades / maxTradesToday));
    }

    const lossesUntilStop =
      nextStake > 0 ? Math.max(0, Math.floor(remainingBuffer / nextStake)) : 0;

    return {
      startBal,
      goalBal,
      maxTradesToday,
      remainingTradesToday,
      todayQualityTarget,
      stopLossAmount,
      stopFloor,
      remainingBuffer,
      remainingToGoal,
      nextStake,
      winProfit,
      breakevenWr,
      expectedGainPerDollar,
      straightWinsNeeded,
      estTotalTrades,
      estWins,
      estLosses,
      estDays,
      lossesUntilStop,
      projectedSteps,
    };
  }, [
    currentBalance,
    state.manualMode,
    state.manualStake,
    state.manualStopLoss,
    state.maxDailyTrades,
    state.mode,
    state.payoutPct,
    state.rr,
    state.startBalance,
    state.targetBalance,
    state.trades.length,
    state.winRatePct,
  ]);

  const targetHit = currentBalance >= state.targetBalance;
  const stopLossHit = currentBalance <= autoPlan.stopFloor;
  const tradeCapHit =
    !targetHit && !stopLossHit && state.trades.length >= autoPlan.maxTradesToday;
  const sessionEnded = targetHit || stopLossHit || tradeCapHit;
  const netPnl = currentBalance - state.startBalance;
  const progressPct = useMemo(() => {
    const span = state.targetBalance - state.startBalance;
    if (span <= 0) return 0;
    return Math.min(
      100,
      Math.max(0, Math.round(((currentBalance - state.startBalance) / span) * 100)),
    );
  }, [currentBalance, state.startBalance, state.targetBalance]);

  function recordOutcome(outcome: "win" | "loss") {
    if (sessionEnded) return;
    const stake = autoPlan.nextStake;
    const pnl =
      outcome === "win" ? autoPlan.winProfit : -Number(stake.toFixed(2));
    const balanceAfter = Number((currentBalance + pnl).toFixed(2));
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());

    update({
      trades: [
        ...state.trades,
        {
          num: state.trades.length + 1,
          stake,
          outcome,
          pnl,
          balanceAfter,
          time,
        },
      ],
    });
  }

  function undoLast() {
    if (state.trades.length === 0) return;
    update({ trades: state.trades.slice(0, -1) });
  }

  function resetSession() {
    update({ date: today.iso, trades: [] });
  }

  const lastTrade = state.trades[state.trades.length - 1];
  const aggressiveTarget =
    state.startBalance > 0 &&
    (state.targetBalance - state.startBalance) / state.startBalance >= 0.5;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)] tabular">
            <Sparkles size={12} />
            {today.label} · Auto Future Planner
          </span>
          <h1 className="mt-2 text-[28px] font-bold tracking-tight md:text-[32px]">
            {locale === "bn"
              ? "অটো মানি ম্যানেজমেন্ট ও প্ল্যানার"
              : "Auto Money Management & Planner"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? "শুধু Balance আর Target বসাও — Stop-Loss, ১ম ট্রেড, আর টার্গেট পূরণে মোট কয়টা ট্রেড/win লাগবে সব নিজে থেকেই বের হবে।"
              : "Enter Balance & Target — Stop-Loss, 1st trade, and full future trade projection are computed automatically."}
          </p>
        </div>

        <div className="flex rounded-[12px] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => update({ mode: "binary" })}
            className={`no-focus-ring rounded-[9px] px-4 py-1.5 text-[13px] font-semibold transition ${
              state.mode === "binary"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            Binary
          </button>
          <button
            type="button"
            onClick={() => update({ mode: "forex" })}
            className={`no-focus-ring rounded-[9px] px-4 py-1.5 text-[13px] font-semibold transition ${
              state.mode === "forex"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--label-2)] hover:text-[var(--label)]"
            }`}
          >
            Forex
          </button>
        </div>
      </div>

      {/* Minimal Setup Inputs (Auto fills Stop-Loss & Stake!) */}
      <div className="grouped space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
              আজকের Balance ($)
            </label>
            <NumberStepper
              value={state.startBalance}
              onChange={(v) => update({ startBalance: v })}
              step={5}
              min={1}
              prefix="$"
              disabled={state.trades.length > 0}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
              চূড়ান্ত Target ($)
            </label>
            <NumberStepper
              value={state.targetBalance}
              onChange={(v) => update({ targetBalance: v })}
              step={5}
              min={1}
              prefix="$"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
              দিনে Quality ট্রেড (Max)
            </label>
            <NumberStepper
              value={state.maxDailyTrades}
              onChange={(v) => update({ maxDailyTrades: Math.min(10, Math.max(1, v)) })}
              step={1}
              min={1}
              max={10}
            />
          </div>

          {state.mode === "binary" ? (
            <div>
              <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
                Broker Payout (%)
              </label>
              <NumberStepper
                value={state.payoutPct}
                onChange={(v) => update({ payoutPct: v })}
                step={1}
                min={50}
                max={100}
                suffix="%"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
                Risk:Reward
              </label>
              <NumberStepper
                value={state.rr}
                onChange={(v) => update({ rr: v })}
                step={0.5}
                min={0.5}
                max={10}
                prefix="1:"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
              সম্ভাব্য Win Rate (%)
            </label>
            <NumberStepper
              value={state.winRatePct}
              onChange={(v) => update({ winRatePct: v })}
              step={5}
              min={10}
              max={95}
              suffix="%"
            />
          </div>
        </div>

        {/* Auto vs Manual toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--separator)] pt-3">
          <div className="text-[12px] text-[var(--label-2)]">
            {state.manualMode
              ? "ম্যানুয়াল মোড চালু: নিজের মতো Stop-Loss ও Stake সেট করতে পারবে।"
              : `Auto Plan চালু: Stop-Loss ($${autoPlan.stopLossAmount.toFixed(2)}) ও ১ম ট্রেড ($${autoPlan.nextStake.toFixed(2)}) নিজে থেকেই ঠিক করা হয়েছে।`}
          </div>
          <button
            type="button"
            onClick={() =>
              update({
                manualMode: !state.manualMode,
                manualStopLoss: autoPlan.stopLossAmount,
                manualStake: autoPlan.nextStake,
              })
            }
            className="no-focus-ring rounded-lg bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)] hover:opacity-85"
          >
            {state.manualMode ? "Auto-তে ফিরে যাও" : "নিজে Edit করো"}
          </button>
        </div>

        {state.manualMode && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
                Manual Stop-Loss ($)
              </label>
              <NumberStepper
                value={state.manualStopLoss}
                onChange={(v) => update({ manualStopLoss: v })}
                step={0.5}
                min={0.5}
                prefix="$"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
                Manual Stake ($)
              </label>
              <NumberStepper
                value={state.manualStake}
                onChange={(v) => update({ manualStake: v })}
                step={0.5}
                min={0.5}
                prefix="$"
              />
            </div>
          </div>
        )}
      </div>

      {/* Big Hero: Next Suggested Trade */}
      {targetHit ? (
        <div className="rounded-[20px] bg-[var(--positive-soft)] p-6 text-center">
          <CheckCircle2 size={32} className="mx-auto mb-2 text-[var(--positive)]" />
          <h2 className="text-[22px] font-bold text-[var(--positive)]">
            আজকের টার্গেট (${state.targetBalance}) পূর্ণ হয়েছে!
          </h2>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            শৃঙ্খলা মেনে এখন চার্ট বন্ধ করো। বেশি লোভে ওভারট্রেডিং করবে না।
          </p>
          <button type="button" onClick={resetSession} className="btn-secondary mt-4">
            <RotateCcw size={14} />
            <span>নতুন সেশন</span>
          </button>
        </div>
      ) : stopLossHit ? (
        <div className="rounded-[20px] bg-[var(--negative-soft)] p-6 text-center">
          <PauseCircle size={32} className="mx-auto mb-2 text-[var(--negative)]" />
          <h2 className="text-[22px] font-bold text-[var(--negative)]">
            আজকের Stop-Loss (${autoPlan.stopFloor.toFixed(2)}) ছুঁয়েছ — ট্রেডিং বন্ধ!
          </h2>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            আজ বিশ্রাম নাও, আগামীকাল নতুনভাবে শুরু করো।
          </p>
          <button type="button" onClick={resetSession} className="btn-secondary mt-4">
            <RotateCcw size={14} />
            <span>রিসেট</span>
          </button>
        </div>
      ) : tradeCapHit ? (
        <div className="rounded-[20px] bg-[var(--accent-soft)] p-6 text-center">
          <ShieldCheck size={32} className="mx-auto mb-2 text-[var(--accent)]" />
          <h2 className="text-[22px] font-bold text-[var(--accent)]">
            আজকের {autoPlan.maxTradesToday}টি Quality ট্রেড সম্পন্ন!
          </h2>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            আজকের ফলাফল:{" "}
            <strong className={netPnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"}>
              {netPnl >= 0 ? `+$${netPnl.toFixed(2)}` : `-$${Math.abs(netPnl).toFixed(2)}`}
            </strong>{" "}
            (ব্যালেন্স ${currentBalance.toFixed(2)})। ওভারট্রেডিং এড়াতে এখন চার্ট বন্ধ করো — বাকি টার্গেট আগামীকাল!
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={undoLast} className="btn-secondary">
              <Undo2 size={14} />
              <span>Undo</span>
            </button>
            <button type="button" onClick={resetSession} className="btn-secondary">
              <RotateCcw size={14} />
              <span>নতুন সেশন</span>
            </button>
          </div>
        </div>
      ) : (
        <section className="grouped p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                Auto Suggested Trade #{state.trades.length + 1}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <span className="text-[38px] font-bold leading-none tabular text-[var(--label)]">
                  ${autoPlan.nextStake.toFixed(2)}
                </span>
                <span className="text-[14px] font-semibold text-[var(--positive)] tabular">
                  Win +${autoPlan.winProfit.toFixed(2)}
                </span>
                <span className="text-[14px] font-semibold text-[var(--negative)] tabular">
                  Loss -${autoPlan.nextStake.toFixed(2)}
                </span>
              </div>
              <p className="mt-2 text-[13.5px] text-[var(--label-2)]">
                {lastTrade
                  ? lastTrade.outcome === "win"
                    ? `আগের ট্রেডে +$${lastTrade.pnl.toFixed(2)} লাভ হয়েছে! নতুন ব্যালেন্স $${currentBalance.toFixed(2)} অনুযায়ী পুরো ভবিষ্যৎ প্ল্যান রিক্যালকুলেট করা হয়েছে।`
                    : `আগের ট্রেডে -$${Math.abs(lastTrade.pnl).toFixed(2)} লস হয়েছে। ব্যালেন্স বাঁচাতে পরের ট্রেড $${autoPlan.nextStake.toFixed(2)} করা হলো।`
                  : `শুরুর Balance $${state.startBalance} → Target $${state.targetBalance} এর জন্য Auto Stop-Loss $${autoPlan.stopLossAmount.toFixed(2)} এবং ১ম ট্রেড $${autoPlan.nextStake.toFixed(2)}।`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => recordOutcome("win")}
                className="no-focus-ring inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[var(--positive)] px-5 text-[14px] font-bold text-[#041b0b] transition active:scale-95"
              >
                <TrendingUp size={16} />
                <span>Win (+${autoPlan.winProfit.toFixed(2)})</span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome("loss")}
                className="no-focus-ring inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[var(--negative)] px-5 text-[14px] font-bold text-white transition active:scale-95"
              >
                <TrendingDown size={16} />
                <span>Loss (-${autoPlan.nextStake.toFixed(2)})</span>
              </button>
            </div>
          </div>

          {state.trades.length > 0 && (
            <div className="mt-4 flex gap-2 border-t border-[var(--separator)] pt-4">
              <button type="button" onClick={undoLast} className="btn-secondary">
                <Undo2 size={14} />
                <span>Undo</span>
              </button>
              <button type="button" onClick={resetSession} className="btn-secondary">
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Auto Computed Future Forecast Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">বর্তমান ব্যালেন্স</div>
          <div className="mt-1 text-[24px] font-bold tabular">
            ${currentBalance.toFixed(2)}
          </div>
          <div
            className={`mt-0.5 text-[12px] font-semibold tabular ${
              netPnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
            }`}
          >
            {netPnl >= 0 ? `+$${netPnl.toFixed(2)}` : `-$${Math.abs(netPnl).toFixed(2)}`} ({progressPct}%)
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">Auto Stop-Loss</div>
          <div className="mt-1 text-[24px] font-bold tabular text-[var(--negative)]">
            ${autoPlan.stopFloor.toFixed(2)}
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--label-3)] tabular">
            সর্বোচ্চ ক্ষতি -${autoPlan.stopLossAmount.toFixed(2)} ({autoPlan.lossesUntilStop} loss)
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">
            ফুল টার্গেট ({state.winRatePct}% WR)
          </div>
          <div className="mt-1 text-[24px] font-bold tabular text-[var(--accent)]">
            {autoPlan.estDays !== null ? `~${autoPlan.estDays} দিন` : "অসম্ভব"}
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--label-3)] tabular">
            {autoPlan.estTotalTrades !== null
              ? `মোট ~${autoPlan.estTotalTrades} ট্রেড (${autoPlan.estWins}W/${autoPlan.estLosses}L)`
              : `BE WR: ${autoPlan.breakevenWr}%`}
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">
            আজকের Quality ট্রেড ({state.trades.length}/{autoPlan.maxTradesToday})
          </div>
          <div className="mt-1 text-[24px] font-bold tabular text-[var(--positive)]">
            ${autoPlan.todayQualityTarget.toFixed(2)}
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--label-3)] tabular">
            বাকি {autoPlan.remainingTradesToday}টি ট্রেড (সব Win হলে)
          </div>
        </div>
      </div>

      {aggressiveTarget && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--caution-soft)] px-4 py-3 text-[13px] text-[var(--caution)]">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          <span>
            একদিনে {Math.round(((state.targetBalance - state.startBalance) / state.startBalance) * 100)}% টার্গেট অনেক বড়। একাধিক সেশনে ভাগ করে নিলে ঝুঁকি অনেক কম থাকবে।
          </span>
        </div>
      )}

      {/* Auto Future Projection Roadmap Table (Capped to today's Quality Trades!) */}
      {!targetHit && !tradeCapHit && autoPlan.projectedSteps.length > 0 && (
        <div className="grouped overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--separator)] px-4 py-3">
            <span className="flex items-center gap-2 text-[14px] font-semibold">
              <Target size={16} className="text-[var(--accent)]" />
              আজকের Quality ট্রেড প্ল্যান ({autoPlan.projectedSteps.length}টি বাকি)
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {autoPlan.straightWinsNeeded > autoPlan.remainingTradesToday
                ? `ফুল টার্গেট ~${autoPlan.estDays ?? Math.ceil(autoPlan.straightWinsNeeded / autoPlan.maxTradesToday)} দিনে ভাগ করে`
                : `আজকেই টার্গেট সম্ভব`}
            </span>
          </div>
          <table className="w-full min-w-[420px] text-left text-[13px] tabular">
            <thead>
              <tr className="text-[var(--label-3)]">
                <th className="px-4 py-2.5 font-medium">ট্রেড</th>
                <th className="px-4 py-2.5 font-medium">সাজেস্টেড Stake</th>
                <th className="px-4 py-2.5 font-medium">Win-এ লাভ</th>
                <th className="px-4 py-2.5 font-medium">প্রজেক্টেড ব্যালেন্স</th>
              </tr>
            </thead>
            <tbody>
              {autoPlan.projectedSteps.map((step) => (
                <tr key={step.tradeNum} className="border-t border-[var(--separator)]">
                  <td className="px-4 py-2.5 font-medium">Trade #{step.tradeNum}</td>
                  <td className="px-4 py-2.5">${step.stake.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-[var(--positive)]">+${step.winProfit.toFixed(2)}</td>
                  <td className="px-4 py-2.5 font-bold">${step.projectedBalance.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Today's Actual Trade Log */}
      {state.trades.length > 0 && (
        <div className="grouped overflow-x-auto">
          <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
            আজকের সম্পন্ন ট্রেড ({today.label})
          </div>
          <table className="w-full min-w-[420px] text-left text-[13px] tabular">
            <thead>
              <tr className="text-[var(--label-3)]">
                <th className="px-4 py-2.5 font-medium">#</th>
                <th className="px-4 py-2.5 font-medium">সময়</th>
                <th className="px-4 py-2.5 font-medium">Stake</th>
                <th className="px-4 py-2.5 font-medium">ফলাফল</th>
                <th className="px-4 py-2.5 font-medium">নতুন ব্যালেন্স</th>
              </tr>
            </thead>
            <tbody>
              {[...state.trades].reverse().map((tr) => (
                <tr key={tr.num} className="border-t border-[var(--separator)]">
                  <td className="px-4 py-2.5 font-medium">Trade #{tr.num}</td>
                  <td className="px-4 py-2.5 text-[var(--label-2)]">{tr.time}</td>
                  <td className="px-4 py-2.5">${tr.stake.toFixed(2)}</td>
                  <td
                    className={`px-4 py-2.5 font-bold ${
                      tr.outcome === "win" ? "text-[var(--positive)]" : "text-[var(--negative)]"
                    }`}
                  >
                    {tr.outcome === "win"
                      ? `WIN (+$${tr.pnl.toFixed(2)})`
                      : `LOSS (-$${Math.abs(tr.pnl).toFixed(2)})`}
                  </td>
                  <td className="px-4 py-2.5 font-bold">${tr.balanceAfter.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="grouped flex items-start gap-3 p-4 text-[12px] text-[var(--label-3)]">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[var(--positive)]" />
        <p>
          সতর্কতা: এটি গাণিতিক মানি ম্যানেজমেন্ট প্রজেকশন — নিশ্চিত লাভের প্রতিশ্রুতি নয়। হারলে কখনো ডাবল (Martingale) করবে না।
        </p>
      </div>
    </div>
  );
}

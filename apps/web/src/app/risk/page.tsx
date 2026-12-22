"use client";

import {
  CheckCircle2,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Undo2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NumberStepper } from "@/components/ui/number-stepper";
import { useAppLocale } from "@/components/providers";

type MarketMode = "binary" | "forex";
type SizingMode = "dynamic_pct" | "flat";
type RiskUnit = "pct" | "usd";

interface SessionTrade {
  num: number;
  stake: number;
  outcome: "win" | "loss";
  pnl: number;
  balanceAfter: number;
  time: string;
}

interface SessionState {
  date: string;
  mode: MarketMode;
  sizing: SizingMode;
  riskUnit: RiskUnit;
  startBalance: number;
  targetBalance: number;
  stopLossAmount: number;
  riskPct: number;
  riskUsd: number;
  payoutPct: number;
  rr: number;
  trades: SessionTrade[];
}

const SESSION_KEY = "bh-live-mm-session-v1";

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

export default function RiskPlanPage() {
  const { locale } = useAppLocale();
  const today = getDhakaToday();

  const [state, setState] = useState<SessionState>({
    date: today.iso,
    mode: "binary",
    sizing: "dynamic_pct",
    riskUnit: "pct",
    startBalance: 50,
    targetBalance: 60,
    stopLossAmount: 5,
    riskPct: 4,
    riskUsd: 2,
    payoutPct: 85,
    rr: 2,
    trades: [],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SessionState>;
        if (parsed.date === today.iso) {
          setState((prev) => ({ ...prev, ...parsed }));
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

  const stopFloor = Math.max(0, state.startBalance - state.stopLossAmount);
  const targetHit = currentBalance >= state.targetBalance;
  const stopLossHit = currentBalance <= stopFloor;
  const sessionEnded = targetHit || stopLossHit;

  const netPnl = currentBalance - state.startBalance;
  const remainingToGoal = Math.max(0, state.targetBalance - currentBalance);
  const remainingLossBuffer = Math.max(0, currentBalance - stopFloor);

  // Effective risk % based on selected unit (% or direct $)
  const effectivePct = useMemo(() => {
    if (state.riskUnit === "pct") return state.riskPct;
    return state.startBalance > 0
      ? Number(((state.riskUsd / state.startBalance) * 100).toFixed(2))
      : 4;
  }, [state.riskUnit, state.riskPct, state.riskUsd, state.startBalance]);

  const suggestion = useMemo(() => {
    let rawStake: number;
    if (state.riskUnit === "usd") {
      rawStake =
        state.sizing === "dynamic_pct"
          ? (currentBalance * effectivePct) / 100
          : state.riskUsd;
    } else {
      rawStake =
        state.sizing === "dynamic_pct"
          ? (currentBalance * state.riskPct) / 100
          : (state.startBalance * state.riskPct) / 100;
    }

    const safeStake = Math.max(
      0.5,
      Math.min(Number(rawStake.toFixed(2)), Number(remainingLossBuffer.toFixed(2))),
    );

    const winProfit =
      state.mode === "binary"
        ? Number((safeStake * (state.payoutPct / 100)).toFixed(2))
        : Number((safeStake * state.rr).toFixed(2));

    const lastTrade = state.trades[state.trades.length - 1];
    let reasonBn = `নতুন সেশন: ব্যালেন্স $${currentBalance.toFixed(2)} অনুযায়ী নিরাপদ ট্রেড $${safeStake.toFixed(2)}।`;
    let reasonEn = `Session start: safe stake $${safeStake.toFixed(2)} for $${currentBalance.toFixed(2)} balance.`;

    if (lastTrade) {
      if (lastTrade.outcome === "win") {
        if (state.sizing === "dynamic_pct") {
          reasonBn = `আগের ট্রেডে +$${lastTrade.pnl.toFixed(2)} লাভ হয়েছে! নতুন ব্যালেন্স ($${currentBalance.toFixed(2)}) অনুযায়ী পরের ট্রেড $${safeStake.toFixed(2)}।`;
          reasonEn = `Last trade won +$${lastTrade.pnl.toFixed(2)}. Scaled safely to $${safeStake.toFixed(2)} for $${currentBalance.toFixed(2)} balance.`;
        } else {
          reasonBn = `আগের ট্রেডে লাভ হয়েছে। ফ্ল্যাট মোডে একই $${safeStake.toFixed(2)} নাও।`;
          reasonEn = `Last trade won. Keep flat stake at $${safeStake.toFixed(2)}.`;
        }
      } else {
        if (state.sizing === "dynamic_pct") {
          reasonBn = `আগের ট্রেডে -$${Math.abs(lastTrade.pnl).toFixed(2)} লস হয়েছে। ব্যালেন্স বাঁচাতে পরের ট্রেড কমিয়ে $${safeStake.toFixed(2)} করা হলো।`;
          reasonEn = `Last trade lost -$${Math.abs(lastTrade.pnl).toFixed(2)}. Reduced next stake to $${safeStake.toFixed(2)} to protect capital.`;
        } else {
          reasonBn = `আগের ট্রেডে লস হয়েছে। একই ফ্ল্যাট $${safeStake.toFixed(2)} নাও।`;
          reasonEn = `Last trade lost. Stay disciplined with flat $${safeStake.toFixed(2)}.`;
        }
      }
    }

    const estWinsNeeded =
      winProfit > 0 ? Math.max(1, Math.ceil(remainingToGoal / winProfit)) : 0;
    const lossesUntilStop =
      safeStake > 0 ? Math.max(1, Math.floor(remainingLossBuffer / safeStake)) : 0;

    return {
      stake: safeStake,
      winProfit,
      reasonBn,
      reasonEn,
      estWinsNeeded,
      lossesUntilStop,
    };
  }, [
    currentBalance,
    effectivePct,
    remainingLossBuffer,
    remainingToGoal,
    state.mode,
    state.payoutPct,
    state.riskPct,
    state.riskUnit,
    state.riskUsd,
    state.rr,
    state.sizing,
    state.startBalance,
    state.trades,
  ]);

  function recordOutcome(outcome: "win" | "loss") {
    if (sessionEnded) return;
    const stake = suggestion.stake;
    const pnl = outcome === "win" ? suggestion.winProfit : -Number(stake.toFixed(2));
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

  const progressPct = useMemo(() => {
    const span = state.targetBalance - state.startBalance;
    if (span <= 0) return 0;
    return Math.min(
      100,
      Math.max(0, Math.round(((currentBalance - state.startBalance) / span) * 100)),
    );
  }, [currentBalance, state.startBalance, state.targetBalance]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)] tabular">
            {today.label} · Live Session Tracker
          </span>
          <h1 className="mt-2 text-[28px] font-bold tracking-tight md:text-[32px]">
            {locale === "bn"
              ? "আজকের ট্রেডিং মানি ম্যানেজমেন্ট"
              : "Today's Session Money Management"}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? "প্রতিটি ট্রেডের পর Win/Loss চাপলে নতুন ব্যালেন্স অনুযায়ী পরের ট্রেড কত ডলারের হবে তা সাথে সাথে দেখাবে।"
              : "Tap Win or Loss after each trade to get the exact next trade size based on your live balance."}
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

      {/* Session Setup with sleek NumberSteppers + % / $ Toggle */}
      <div className="grouped grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
            আজকের শুরুর Balance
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
            আজকের Target Balance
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
            আজকে সর্বোচ্চ Loss Limit
          </label>
          <NumberStepper
            value={state.stopLossAmount}
            onChange={(v) => update({ stopLossAmount: v })}
            step={1}
            min={1}
            prefix="$"
          />
        </div>

        {/* Stake / Risk with % OR Direct $ Toggle */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[12px] text-[var(--label-2)]">
              {state.mode === "binary" ? "প্রতি ট্রেডে Stake" : "প্রতি ট্রেডে Risk"}
            </label>
            <div className="flex rounded-[7px] bg-[var(--surface-2)] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => update({ riskUnit: "pct" })}
                className={`no-focus-ring rounded-[5px] px-2 py-0.5 transition ${
                  state.riskUnit === "pct"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--label-3)]"
                }`}
              >
                %
              </button>
              <button
                type="button"
                onClick={() => update({ riskUnit: "usd" })}
                className={`no-focus-ring rounded-[5px] px-2 py-0.5 transition ${
                  state.riskUnit === "usd"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--label-3)]"
                }`}
              >
                $
              </button>
            </div>
          </div>
          {state.riskUnit === "pct" ? (
            <NumberStepper
              value={state.riskPct}
              onChange={(v) => update({ riskPct: v })}
              step={0.5}
              min={0.5}
              max={25}
              suffix="%"
            />
          ) : (
            <NumberStepper
              value={state.riskUsd}
              onChange={(v) => update({ riskUsd: v })}
              step={0.5}
              min={0.5}
              max={state.startBalance}
              prefix="$"
            />
          )}
        </div>

        {state.mode === "binary" ? (
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--label-2)]">
              Broker Payout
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
            {locale === "bn" ? "ট্রেড সাইজিং নিয়ম" : "Sizing Rule"}
          </label>
          <div className="grid h-10 grid-cols-2 gap-1 rounded-[12px] bg-[var(--surface-2)] p-1">
            <button
              type="button"
              onClick={() => update({ sizing: "dynamic_pct" })}
              className={`no-focus-ring rounded-[8px] text-[12px] font-semibold transition ${
                state.sizing === "dynamic_pct"
                  ? "bg-[var(--surface)] text-[var(--label)]"
                  : "text-[var(--label-3)]"
              }`}
            >
              {locale === "bn" ? "ডাইনামিক %" : "Dynamic %"}
            </button>
            <button
              type="button"
              onClick={() => update({ sizing: "flat" })}
              className={`no-focus-ring rounded-[8px] text-[12px] font-semibold transition ${
                state.sizing === "flat"
                  ? "bg-[var(--surface)] text-[var(--label)]"
                  : "text-[var(--label-3)]"
              }`}
            >
              {locale === "bn" ? "ফ্ল্যাট (Fixed)" : "Flat Fixed"}
            </button>
          </div>
        </div>
      </div>

      {/* Live Status Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
            {netPnl >= 0 ? `+$${netPnl.toFixed(2)}` : `-$${Math.abs(netPnl).toFixed(2)}`} আজ
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">আজকের টার্গেট</div>
          <div className="mt-1 text-[24px] font-bold tabular text-[var(--positive)]">
            ${state.targetBalance.toFixed(2)}
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--label-3)] tabular">
            বাকি ${remainingToGoal.toFixed(2)} (~{suggestion.estWinsNeeded} win)
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">Stop-Loss সীমা</div>
          <div className="mt-1 text-[24px] font-bold tabular text-[var(--negative)]">
            ${stopFloor.toFixed(2)}
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--label-3)] tabular">
            বাফার ${remainingLossBuffer.toFixed(2)} ({suggestion.lossesUntilStop} loss)
          </div>
        </div>

        <div className="grouped p-4">
          <div className="text-[12px] text-[var(--label-2)]">আজকের ট্রেড</div>
          <div className="mt-1 text-[24px] font-bold tabular">{state.trades.length}</div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--positive)] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Target Hit / Stop-Loss Hit Banners OR Live Next Trade Assistant */}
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
            <span>নতুন সেশন শুরু করো</span>
          </button>
        </div>
      ) : stopLossHit ? (
        <div className="rounded-[20px] bg-[var(--negative-soft)] p-6 text-center">
          <PauseCircle size={32} className="mx-auto mb-2 text-[var(--negative)]" />
          <h2 className="text-[22px] font-bold text-[var(--negative)]">
            আজকের Stop-Loss (${stopFloor.toFixed(2)}) ছুঁয়েছ — ট্রেডিং বন্ধ!
          </h2>
          <p className="mt-1 text-[14px] text-[var(--label-2)]">
            একদিনে লস রিকভার করতে গিয়ে একাউন্ট জিরো করবে না। আজ বিশ্রাম নাও, আগামীকাল নতুনভাবে শুরু করো।
          </p>
          <button type="button" onClick={resetSession} className="btn-secondary mt-4">
            <RotateCcw size={14} />
            <span>রিসেট করো</span>
          </button>
        </div>
      ) : (
        <section className="grouped p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                Next Suggested Trade #{state.trades.length + 1}
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="text-[36px] font-bold tabular text-[var(--label)]">
                  ${suggestion.stake.toFixed(2)}
                </span>
                <span className="text-[14px] text-[var(--positive)] tabular">
                  Win: +${suggestion.winProfit.toFixed(2)}
                </span>
                <span className="text-[14px] text-[var(--negative)] tabular">
                  Loss: -${suggestion.stake.toFixed(2)}
                </span>
              </div>
              <p className="mt-1.5 text-[14px] text-[var(--label-2)]">
                {locale === "bn" ? suggestion.reasonBn : suggestion.reasonEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => recordOutcome("win")}
                className="no-focus-ring inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[var(--positive)] px-5 text-[14px] font-bold text-[#041b0b] transition active:scale-95"
              >
                <TrendingUp size={16} />
                <span>Win (+${suggestion.winProfit.toFixed(2)})</span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome("loss")}
                className="no-focus-ring inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[var(--negative)] px-5 text-[14px] font-bold text-white transition active:scale-95"
              >
                <TrendingDown size={16} />
                <span>Loss (-${suggestion.stake.toFixed(2)})</span>
              </button>
            </div>
          </div>

          {state.trades.length > 0 && (
            <div className="mt-4 flex gap-2 border-t border-[var(--separator)] pt-4">
              <button type="button" onClick={undoLast} className="btn-secondary">
                <Undo2 size={14} />
                <span>Undo last</span>
              </button>
              <button type="button" onClick={resetSession} className="btn-secondary">
                <RotateCcw size={14} />
                <span>Reset today</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Today's Trade Log */}
      {state.trades.length > 0 && (
        <div className="grouped overflow-x-auto">
          <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
            আজকের ট্রেড তালিকা ({today.label})
          </div>
          <table className="w-full min-w-[420px] text-left text-[13px] tabular">
            <thead>
              <tr className="text-[var(--label-3)]">
                <th className="px-4 py-2.5 font-medium">#</th>
                <th className="px-4 py-2.5 font-medium">সময়</th>
                <th className="px-4 py-2.5 font-medium">Stake / Risk</th>
                <th className="px-4 py-2.5 font-medium">ফলাফল</th>
                <th className="px-4 py-2.5 font-medium">নতুন ব্যালেন্স</th>
              </tr>
            </thead>
            <tbody>
              {[...state.trades].reverse().map((tr) => (
                <tr key={tr.num} className="border-t border-[var(--separator)]">
                  <td className="px-4 py-3 font-medium">Trade #{tr.num}</td>
                  <td className="px-4 py-3 text-[var(--label-2)]">{tr.time}</td>
                  <td className="px-4 py-3">${tr.stake.toFixed(2)}</td>
                  <td
                    className={`px-4 py-3 font-bold ${
                      tr.outcome === "win" ? "text-[var(--positive)]" : "text-[var(--negative)]"
                    }`}
                  >
                    {tr.outcome === "win"
                      ? `WIN (+$${tr.pnl.toFixed(2)})`
                      : `LOSS (-$${Math.abs(tr.pnl).toFixed(2)})`}
                  </td>
                  <td className="px-4 py-3 font-bold">${tr.balanceAfter.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="grouped flex items-start gap-3 p-4 text-[12px] text-[var(--label-3)]">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[var(--positive)]" />
        <p>
          নিরাপদ নিয়ম: ডাইনামিক % মোডে লাভ হলে পরের ট্রেড একটু বাড়বে, আর লস হলে রিস্ক কমে যাবে যাতে ব্যালেন্স টিকে থাকে। কখনো হারলে ডাবল (Martingale) করবে না।
        </p>
      </div>
    </div>
  );
}

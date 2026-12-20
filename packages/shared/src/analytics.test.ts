import { describe, expect, it } from "vitest";
import { calculateBacktestMetrics, runMonteCarlo } from "./analytics.js";

describe("Phase 3 backtest analytics & Monte Carlo", () => {
  it("computes equity curve, max drawdown, and longest losing streak", () => {
    const metrics = calculateBacktestMetrics([
      { result_r: 2, followed_rules: true },
      { result_r: -1, followed_rules: true },
      { result_r: -1, followed_rules: false },
      { result_r: -1, followed_rules: true },
      { result_r: 2, followed_rules: true },
    ]);

    expect(metrics.totalTrades).toBe(5);
    expect(metrics.wins).toBe(2);
    expect(metrics.losses).toBe(3);
    expect(metrics.winRatePct).toBe(40);
    expect(metrics.totalR).toBe(1);
    expect(metrics.expectancyR).toBe(0.2);
    expect(metrics.maxDrawdownR).toBe(3);
    expect(metrics.longestLosingStreak).toBe(3);
    expect(metrics.ruleFollowedPct).toBe(80);
    expect(metrics.equityCurve).toEqual([2, 1, 0, -1, 1]);
  });

  it("handles empty trade lists safely", () => {
    const metrics = calculateBacktestMetrics([]);
    expect(metrics.totalTrades).toBe(0);
    expect(metrics.equityCurve).toEqual([]);
  });

  it("runs deterministic seeded Monte Carlo simulations", () => {
    const a = runMonteCarlo({
      winRatePct: 45,
      avgRR: 2,
      tradesPerSim: 50,
      simulations: 500,
      seed: 123,
    });
    const b = runMonteCarlo({
      winRatePct: 45,
      avgRR: 2,
      tradesPerSim: 50,
      simulations: 500,
      seed: 123,
    });

    expect(a.finalR_p50).toBe(b.finalR_p50);
    expect(a.maxDrawdown_p95).toBeGreaterThanOrEqual(a.maxDrawdown_p50);
    expect(a.longestLossStreak_p95).toBeGreaterThanOrEqual(a.longestLossStreak_p50);
    expect(a.samplePaths.length).toBeGreaterThan(0);
  });
});

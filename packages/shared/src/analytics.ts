import { round } from "./calculators.js";

export interface SimpleTradeResult {
  result_r: number;
  followed_rules: boolean;
}

export interface BacktestMetrics {
  totalTrades: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRatePct: number;
  avgWinR: number;
  avgLossR: number;
  expectancyR: number;
  totalR: number;
  maxDrawdownR: number;
  longestLosingStreak: number;
  ruleFollowedPct: number;
  equityCurve: number[];
  drawdownCurve: number[];
}

export function calculateBacktestMetrics(
  trades: SimpleTradeResult[],
): BacktestMetrics {
  if (trades.length === 0) {
    return {
      totalTrades: 0,
      wins: 0,
      losses: 0,
      breakeven: 0,
      winRatePct: 0,
      avgWinR: 0,
      avgLossR: 0,
      expectancyR: 0,
      totalR: 0,
      maxDrawdownR: 0,
      longestLosingStreak: 0,
      ruleFollowedPct: 0,
      equityCurve: [],
      drawdownCurve: [],
    };
  }

  let wins = 0;
  let losses = 0;
  let breakeven = 0;
  let winSum = 0;
  let lossSum = 0;
  let followed = 0;

  let equity = 0;
  let peak = 0;
  let maxDrawdown = 0;
  let currentLossStreak = 0;
  let longestLossStreak = 0;

  const equityCurve: number[] = [];
  const drawdownCurve: number[] = [];

  for (const t of trades) {
    if (t.followed_rules) followed += 1;

    if (t.result_r > 0) {
      wins += 1;
      winSum += t.result_r;
      currentLossStreak = 0;
    } else if (t.result_r < 0) {
      losses += 1;
      lossSum += Math.abs(t.result_r);
      currentLossStreak += 1;
      if (currentLossStreak > longestLossStreak) {
        longestLossStreak = currentLossStreak;
      }
    } else {
      breakeven += 1;
      currentLossStreak = 0;
    }

    equity = round(equity + t.result_r, 4);
    if (equity > peak) peak = equity;
    const dd = round(peak - equity, 4);
    if (dd > maxDrawdown) maxDrawdown = dd;

    equityCurve.push(round(equity, 2));
    drawdownCurve.push(round(dd, 2));
  }

  const totalTrades = trades.length;
  const winRatePct = round((wins / totalTrades) * 100, 1);
  const avgWinR = wins > 0 ? round(winSum / wins, 2) : 0;
  const avgLossR = losses > 0 ? round(lossSum / losses, 2) : 0;
  const expectancyR = round(equity / totalTrades, 2);
  const ruleFollowedPct = round((followed / totalTrades) * 100, 1);

  return {
    totalTrades,
    wins,
    losses,
    breakeven,
    winRatePct,
    avgWinR,
    avgLossR,
    expectancyR,
    totalR: round(equity, 2),
    maxDrawdownR: round(maxDrawdown, 2),
    longestLosingStreak: longestLossStreak,
    ruleFollowedPct,
    equityCurve,
    drawdownCurve,
  };
}

/**
 * Deterministic mulberry32 PRNG for testable Monte Carlo simulations.
 */
function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.floor((p / 100) * sorted.length)),
  );
  return sorted[idx] ?? 0;
}

export interface MonteCarloResult {
  simulations: number;
  tradesPerSim: number;
  finalR_p5: number;
  finalR_p50: number;
  finalR_p95: number;
  negativeEndingPct: number;
  maxDrawdown_p50: number;
  maxDrawdown_p95: number;
  longestLossStreak_p50: number;
  longestLossStreak_p95: number;
  samplePaths: number[][];
}

export function runMonteCarlo(params: {
  winRatePct: number;
  avgRR: number;
  tradesPerSim?: number;
  simulations?: number;
  seed?: number;
  samplePathsCount?: number;
}): MonteCarloResult {
  const {
    winRatePct,
    avgRR,
    tradesPerSim = 100,
    simulations = 10_000,
    seed = 42,
    samplePathsCount = 24,
  } = params;

  const winProb = Math.max(0, Math.min(1, winRatePct / 100));
  const rand = createSeededRandom(seed);

  const finals: number[] = [];
  const maxDrawdowns: number[] = [];
  const maxLossStreaks: number[] = [];
  const samplePaths: number[][] = [];
  let negativeCount = 0;

  for (let s = 0; s < simulations; s++) {
    let eq = 0;
    let peak = 0;
    let maxDD = 0;
    let streak = 0;
    let maxStreak = 0;
    const capture = s < samplePathsCount;
    const path: number[] | null = capture ? [0] : null;

    for (let i = 0; i < tradesPerSim; i++) {
      const won = rand() < winProb;
      if (won) {
        eq += avgRR;
        streak = 0;
      } else {
        eq -= 1;
        streak += 1;
        if (streak > maxStreak) maxStreak = streak;
      }
      if (eq > peak) peak = eq;
      const dd = peak - eq;
      if (dd > maxDD) maxDD = dd;
      if (path) path.push(round(eq, 2));
    }

    if (eq < 0) negativeCount += 1;
    finals.push(round(eq, 2));
    maxDrawdowns.push(round(maxDD, 2));
    maxLossStreaks.push(maxStreak);
    if (path) samplePaths.push(path);
  }

  finals.sort((a, b) => a - b);
  maxDrawdowns.sort((a, b) => a - b);
  maxLossStreaks.sort((a, b) => a - b);

  return {
    simulations,
    tradesPerSim,
    finalR_p5: percentile(finals, 5),
    finalR_p50: percentile(finals, 50),
    finalR_p95: percentile(finals, 95),
    negativeEndingPct: round((negativeCount / simulations) * 100, 1),
    maxDrawdown_p50: percentile(maxDrawdowns, 50),
    maxDrawdown_p95: percentile(maxDrawdowns, 95),
    longestLossStreak_p50: percentile(maxLossStreaks, 50),
    longestLossStreak_p95: percentile(maxLossStreaks, 95),
    samplePaths,
  };
}

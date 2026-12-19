export const STANDARD_LOT_UNITS = 100_000;

export function getPipSize(pair: string): number {
  return pair.toUpperCase().includes("JPY") ? 0.01 : 0.0001;
}

export function priceToPips(pair: string, priceDiff: number): number {
  const pipSize = getPipSize(pair);
  return round(Math.abs(priceDiff) / pipSize, 2);
}

/**
 * Margin = (lots * units_per_lot * price) / leverage
 * Test: 0.5 lot EURUSD @ 1.20, leverage 1:200 -> $300
 * Test: 0.2 lot @ 1.10, leverage 1:100 -> $220
 */
export function calculateMargin(params: {
  lots: number;
  price: number;
  leverage: number;
  unitsPerLot?: number;
}): number {
  const { lots, price, leverage, unitsPerLot = STANDARD_LOT_UNITS } = params;
  if (leverage <= 0) {
    throw new Error("Leverage must be greater than 0");
  }
  const positionValue = lots * unitsPerLot * price;
  return round(positionValue / leverage, 2);
}

/**
 * Position size (lots) = riskAmount / (slPips * pipValuePerLot)
 * Test: balance $1,000, risk 1% = $10, SL 20 pips, pipValuePerLot $10 -> 0.05 lot
 */
export function calculatePositionSize(params: {
  balance: number;
  riskPct: number;
  slPips: number;
  pipValuePerLot?: number;
}): {
  riskAmount: number;
  lots: number;
} {
  const { balance, riskPct, slPips, pipValuePerLot = 10 } = params;
  if (slPips <= 0 || pipValuePerLot <= 0) {
    throw new Error("SL pips and pip value per lot must be greater than 0");
  }
  const riskAmount = round(balance * (riskPct / 100), 2);
  const lots = round(riskAmount / (slPips * pipValuePerLot), 4);
  return { riskAmount, lots };
}

/**
 * Risk:Reward ratio from entry, stop loss, and take profit.
 */
export function calculateRiskReward(params: {
  entry: number;
  sl: number;
  tp: number;
}): number {
  const risk = Math.abs(params.entry - params.sl);
  const reward = Math.abs(params.tp - params.entry);
  if (risk === 0) {
    throw new Error("Risk distance cannot be zero");
  }
  return round(reward / risk, 2);
}

/**
 * Breakeven win rate = 1 / (1 + RR)
 * Test: RR 1 -> 0.50 (50%), RR 2 -> 0.3333 (33.3%), RR 3 -> 0.25 (25%)
 */
export function calculateBreakevenWinRate(rr: number): number {
  if (rr <= 0) {
    throw new Error("RR must be greater than 0");
  }
  return round((1 / (1 + rr)) * 100, 1);
}

/**
 * Expectancy (R) = winRate * avgWinR - lossRate * avgLossR
 * Test: 40% win, avgWin 2R, avgLoss 1R -> +0.2R
 */
export function calculateExpectancyR(params: {
  winRatePct: number;
  avgWinR: number;
  avgLossR?: number;
}): number {
  const { winRatePct, avgWinR, avgLossR = 1 } = params;
  const winProb = winRatePct / 100;
  const lossProb = 1 - winProb;
  return round(winProb * avgWinR - lossProb * avgLossR, 2);
}

/**
 * Recovery percentage needed after drawdown d (%): d / (1 - d)
 * Test: 10% -> 11.1%, 20% -> 25%, 50% -> 100%
 */
export function calculateDrawdownRecoveryPct(drawdownPct: number): number {
  if (drawdownPct < 0 || drawdownPct >= 100) {
    throw new Error("Drawdown percentage must be between 0 and 99.99");
  }
  const d = drawdownPct / 100;
  return round((d / (1 - d)) * 100, 1);
}

export function round(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

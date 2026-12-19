import { describe, expect, it } from "vitest";
import {
  calculateBreakevenWinRate,
  calculateDrawdownRecoveryPct,
  calculateExpectancyR,
  calculateMargin,
  calculatePositionSize,
  calculateRiskReward,
  getPipSize,
  priceToPips,
} from "./calculators.js";

describe("AGENTS.md §3 Forex domain acceptance tests", () => {
  it("handles pip sizes for standard and JPY pairs", () => {
    expect(getPipSize("EURUSD")).toBe(0.0001);
    expect(getPipSize("USDJPY")).toBe(0.01);
    expect(priceToPips("EURUSD", 0.002)).toBe(20);
    expect(priceToPips("USDJPY", 0.25)).toBe(25);
  });

  it("calculates margin accurately", () => {
    expect(calculateMargin({ lots: 0.5, price: 1.2, leverage: 200 })).toBe(300);
    expect(calculateMargin({ lots: 0.2, price: 1.1, leverage: 100 })).toBe(220);
  });

  it("calculates position size accurately", () => {
    const result = calculatePositionSize({
      balance: 1000,
      riskPct: 1,
      slPips: 20,
      pipValuePerLot: 10,
    });
    expect(result.riskAmount).toBe(10);
    expect(result.lots).toBe(0.05);
  });

  it("calculates risk:reward ratio", () => {
    expect(calculateRiskReward({ entry: 1.1, sl: 1.098, tp: 1.104 })).toBe(2);
  });

  it("calculates breakeven win rate", () => {
    expect(calculateBreakevenWinRate(1)).toBe(50);
    expect(calculateBreakevenWinRate(2)).toBe(33.3);
    expect(calculateBreakevenWinRate(3)).toBe(25);
  });

  it("calculates expectancy in R", () => {
    expect(
      calculateExpectancyR({ winRatePct: 40, avgWinR: 2, avgLossR: 1 }),
    ).toBe(0.2);
  });

  it("calculates drawdown recovery percentage", () => {
    expect(calculateDrawdownRecoveryPct(10)).toBe(11.1);
    expect(calculateDrawdownRecoveryPct(20)).toBe(25);
    expect(calculateDrawdownRecoveryPct(50)).toBe(100);
  });
});

export interface RoadmapWeek {
  week_no: number;
  phase: string;
  title: string;
  goal: string;
  checkpoint_text: string;
}

export interface RoadmapDay {
  day_no: number;
  week_no: number;
  title: string;
  body: string;
  exercise: string;
  is_review: boolean;
}

export interface DayProgressEntry {
  done: boolean;
  note: string;
  done_at?: string;
}

export interface CheckpointEntry {
  status: "pending" | "passed" | "skipped";
  review: string;
  reason?: string;
  passed_at?: string;
}

export interface TrackerState {
  startDate: string;
  dayShift: number;
  days: Record<number, DayProgressEntry>;
  checkpoints: Record<number, CheckpointEntry>;
}

export const MISTAKE_TAGS = [
  "FOMO",
  "Revenge trade",
  "Overtrading",
  "SL সরানো",
  "News-এ ঢোকা",
  "Lot বাড়ানো",
  "Chasing",
  "অন্য",
] as const;

export const MOOD_OPTIONS = [
  { id: "calm", bn: "শান্ত", en: "Calm" },
  { id: "confident", bn: "আত্মবিশ্বাসী", en: "Confident" },
  { id: "anxious", bn: "উদ্বিগ্ন", en: "Anxious" },
  { id: "angry", bn: "রাগান্বিত", en: "Angry" },
  { id: "tired", bn: "ক্লান্ত", en: "Tired" },
  { id: "greedy", bn: "লোভী / অধৈর্য", en: "Greedy / Impatient" },
] as const;

export const PLATFORM_OPTIONS = [
  "TradingView Replay",
  "MT5 demo",
  "TradingView paper",
] as const;

export const PRE_TRADE_CHECKLIST = [
  { id: "plan", bn: "Setup কি আমার Trading Plan অনুযায়ী?", en: "Does this setup match my Trading Plan?" },
  { id: "trend", bn: "Higher timeframe দিক স্পষ্ট আছে?", en: "Is the higher-timeframe direction clear?" },
  { id: "rr", bn: "Risk:Reward কি কমপক্ষে 1:2?", en: "Is Risk:Reward at least 1:2?" },
  { id: "risk", bn: "ঝুঁকি কি ১% (সর্বোচ্চ ২%) এর ভেতরে?", en: "Is risk within 1% (max 2%)?" },
  { id: "sl", bn: "Invalidation অনুযায়ী SL আগে থেকেই ঠিক করা?", en: "Is SL placed at proper invalidation?" },
  { id: "news", bn: "আগামী ৩০ মিনিটে কোনো Red Folder news নেই?", en: "No Red Folder news in the next 30 minutes?" },
  { id: "calm", bn: "আমি কি শান্ত আছি (FOMO বা Revenge নয়)?", en: "Am I calm (not FOMO or revenge)?" },
] as const;

export interface JournalTrade {
  id: string;
  date: string;
  pair: string;
  side: "buy" | "sell";
  setup: string;
  entry: number;
  sl: number;
  tp: number;
  lot: number;
  result_r: number;
  followed_rules: boolean;
  mood: string;
  platform: string;
  mistake_tags: string[];
  flags?: string[];
  notes: string;
  checklist_answers: Record<string, boolean>;
  created_at: string;
}

export type DailyOutcome = "traded" | "no_setup" | "no_look";

export interface DailyLogEntry {
  date: string;
  outcome: DailyOutcome;
  note: string;
}

export interface LossProtocolState {
  cooldownUntil: string | null;
  reflection: string;
  triggeredAt: string | null;
}

export interface ProfileSettings {
  displayName: string;
  startDate: string;
  timezone: string;
  balanceDemo: number;
  riskPct: number;
  dailyLossLimit: number;
  weeklyLossLimit: number;
  cooldownMinutes: number;
  consecutiveLossPlan: string;
}

const TRACKER_KEY = "bh-tracker-v1";
const JOURNAL_KEY = "bh-journal-v1";
const DAILY_LOGS_KEY = "bh-daily-logs-v1";
const PROTOCOL_KEY = "bh-loss-protocol-v1";
const PROFILE_KEY = "bh-profile-draft";

export const DEFAULT_LOSS_PLAN =
  "১. চার্ট বন্ধ করে কমপক্ষে ১ ঘণ্টা বিরতি নেবো।\n২. তিনটি ট্রেডের কারণ জার্নালে লিখবো।\n৩. পরের ট্রেডে কখনো lot বাড়াবো না।\n৪. শান্ত হলে পরের সেশনে ফিরবো।";

export function loadProfileSettings(): ProfileSettings {
  const fallback: ProfileSettings = {
    displayName: "Ridoy",
    startDate: "2026-12-20",
    timezone: "Asia/Dhaka",
    balanceDemo: 1000,
    riskPct: 1,
    dailyLossLimit: 2,
    weeklyLossLimit: 5,
    cooldownMinutes: 60,
    consecutiveLossPlan: DEFAULT_LOSS_PLAN,
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<ProfileSettings>) };
  } catch {
    return fallback;
  }
}

export function saveProfileSettings(s: ProfileSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function loadTrackerState(): TrackerState {
  const fallback: TrackerState = {
    startDate: "2026-12-20",
    dayShift: 0,
    days: {},
    checkpoints: {},
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<TrackerState>) };
  } catch {
    return fallback;
  }
}

export function saveTrackerState(state: TrackerState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TRACKER_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadTrades(): JournalTrade[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(JOURNAL_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as JournalTrade[];
  } catch {
    return [];
  }
}

export function saveTrades(trades: JournalTrade[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(trades));
  } catch {
    // ignore
  }
}

export function loadDailyLogs(): Record<string, DailyLogEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(DAILY_LOGS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, DailyLogEntry>;
  } catch {
    return {};
  }
}

export function saveDailyLogs(logs: Record<string, DailyLogEntry>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DAILY_LOGS_KEY, JSON.stringify(logs));
  } catch {
    // ignore
  }
}

export function loadLossProtocol(): LossProtocolState {
  const fallback: LossProtocolState = {
    cooldownUntil: null,
    reflection: "",
    triggeredAt: null,
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(PROTOCOL_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<LossProtocolState>) };
  } catch {
    return fallback;
  }
}

export function saveLossProtocol(state: LossProtocolState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROTOCOL_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function getTodayIso(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function getLossLimitStatus(
  trades: JournalTrade[],
  settings: ProfileSettings,
) {
  const today = getTodayIso();
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 6);
  const weekAgoIso = weekAgo.toISOString().slice(0, 10);

  const dailyR = trades
    .filter((t) => t.date === today)
    .reduce((sum, t) => sum + t.result_r, 0);
  const weeklyR = trades
    .filter((t) => t.date >= weekAgoIso && t.date <= today)
    .reduce((sum, t) => sum + t.result_r, 0);

  const dailyLossPct = dailyR < 0 ? Math.abs(dailyR) * settings.riskPct : 0;
  const weeklyLossPct = weeklyR < 0 ? Math.abs(weeklyR) * settings.riskPct : 0;

  const dailyRatio =
    settings.dailyLossLimit > 0 ? dailyLossPct / settings.dailyLossLimit : 0;
  const weeklyRatio =
    settings.weeklyLossLimit > 0 ? weeklyLossPct / settings.weeklyLossLimit : 0;

  return {
    dailyR,
    weeklyR,
    dailyLossPct,
    weeklyLossPct,
    dailyRatio,
    weeklyRatio,
    dailyLocked: dailyRatio >= 1,
    weeklyLocked: weeklyRatio >= 1,
  };
}

export function hasThreeConsecutiveLosses(trades: JournalTrade[]): boolean {
  if (trades.length < 3) return false;
  const latest = [...trades]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3);
  return latest.every((t) => t.result_r < 0);
}

export function isWeekUnlocked(
  weekNo: number,
  checkpoints: Record<number, CheckpointEntry>,
): boolean {
  if (weekNo <= 1) return true;
  const prev = checkpoints[weekNo - 1];
  return prev?.status === "passed" || prev?.status === "skipped";
}

export function getPhaseColor(phase: string): string {
  switch (phase) {
    case "Foundation":
      return "#30d158";
    case "Price Action":
      return "#0a84ff";
    case "Risk & Psychology":
      return "#ff9f0a";
    case "SMC":
      return "#bf5af2";
    case "Advanced":
      return "#ff375f";
    case "Strategy":
      return "#32d74b";
    case "Forward Test":
      return "#ffd60a";
    default:
      return "#0a84ff";
  }
}

export function generateSampleDemoTrades(): JournalTrade[] {
  const pairs = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];
  const setups = ["BOS + FVG", "Liquidity Sweep", "OB Retest"];
  const moods = ["calm", "calm", "confident", "calm", "anxious", "angry", "tired", "greedy"];
  const results = [2, -1, 2.5, -1, -1, -1, 3, 2, -1, 2, 1.5, -1, 2, -1, 2.2, -1, 2, -1, 3, -1];
  const base = new Date();
  return results.map((r, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() - (20 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const mood = moods[i % moods.length] ?? "calm";
    const broken = mood === "angry" || (r < 0 && i % 5 === 0);
    const tags = broken ? [i % 2 === 0 ? "FOMO" : "Revenge trade"] : [];
    return {
      id: `demo-${i + 1}`,
      date: dateStr,
      pair: pairs[i % pairs.length] ?? "EURUSD",
      side: i % 2 === 0 ? "buy" : "sell",
      setup: setups[i % setups.length] ?? "BOS + FVG",
      entry: 1.1,
      sl: 1.098,
      tp: 1.104,
      lot: 0.05,
      result_r: r,
      followed_rules: !broken,
      mood,
      platform: "TradingView Replay",
      mistake_tags: tags,
      notes: "Sample demo backtest trade",
      checklist_answers: {},
      created_at: d.toISOString(),
    };
  });
}

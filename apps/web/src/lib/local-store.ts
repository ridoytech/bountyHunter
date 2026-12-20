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
  notes: string;
  checklist_answers: Record<string, boolean>;
  created_at: string;
}

const TRACKER_KEY = "bh-tracker-v1";
const JOURNAL_KEY = "bh-journal-v1";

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
    // ignore storage errors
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
    // ignore storage errors
  }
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

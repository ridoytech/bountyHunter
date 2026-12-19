import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  display_name: text("display_name").notNull().default("Trader"),
  start_date: date("start_date").notNull().default("2026-12-20"),
  timezone: text("timezone").notNull().default("Asia/Dhaka"),
  locale: text("locale").notNull().default("bn"),
  balance_demo: numeric("balance_demo", { precision: 14, scale: 2 })
    .notNull()
    .default("1000.00"),
  risk_pct: numeric("risk_pct", { precision: 5, scale: 2 })
    .notNull()
    .default("1.00"),
  daily_loss_limit_pct: numeric("daily_loss_limit_pct", {
    precision: 5,
    scale: 2,
  })
    .notNull()
    .default("2.00"),
  weekly_loss_limit_pct: numeric("weekly_loss_limit_pct", {
    precision: 5,
    scale: 2,
  })
    .notNull()
    .default("5.00"),
  cooldown_minutes: integer("cooldown_minutes").notNull().default(60),
  consecutive_loss_plan_md: text("consecutive_loss_plan_md")
    .notNull()
    .default(""),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const roadmapWeeks = pgTable("roadmap_weeks", {
  id: serial("id").primaryKey(),
  week_no: integer("week_no").notNull().unique(),
  phase: text("phase").notNull(),
  title: text("title").notNull(),
  goal: text("goal").notNull(),
  checkpoint_text: text("checkpoint_text").notNull(),
});

export const roadmapDays = pgTable("roadmap_days", {
  id: serial("id").primaryKey(),
  day_no: integer("day_no").notNull().unique(),
  week_id: integer("week_id")
    .notNull()
    .references(() => roadmapWeeks.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  exercise: text("exercise").notNull(),
  is_review: boolean("is_review").notNull().default(false),
});

export const dayProgress = pgTable(
  "day_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id").notNull(),
    day_no: integer("day_no").notNull(),
    done_at: timestamp("done_at", { withTimezone: true }),
    note: text("note").notNull().default(""),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("day_progress_user_day_idx").on(table.user_id, table.day_no)],
);

export const weekCheckpoints = pgTable(
  "week_checkpoints",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id").notNull(),
    week_no: integer("week_no").notNull(),
    status: text("status").notNull().default("pending"),
    reason: text("reason").notNull().default(""),
    passed_at: timestamp("passed_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("week_checkpoints_user_week_idx").on(table.user_id, table.week_no),
  ],
);

export const strategyVersions = pgTable("strategy_versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  user_id: uuid("user_id").notNull(),
  name: text("name").notNull(),
  version: text("version").notNull(),
  rules_md: text("rules_md").notNull().default(""),
  status: text("status").notNull().default("draft"),
  frozen_at: timestamp("frozen_at", { withTimezone: true }),
  change_reason: text("change_reason").notNull().default(""),
  evidence_links: jsonb("evidence_links").$type<string[]>().notNull().default([]),
  parent_id: uuid("parent_id"),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const journalTrades = pgTable("journal_trades", {
  id: uuid("id").defaultRandom().primaryKey(),
  user_id: uuid("user_id").notNull(),
  trade_date: timestamp("trade_date", { withTimezone: true }).notNull(),
  pair: text("pair").notNull(),
  side: text("side").notNull(),
  setup: text("setup").notNull().default(""),
  entry: numeric("entry", { precision: 14, scale: 6 }).notNull(),
  sl: numeric("sl", { precision: 14, scale: 6 }).notNull(),
  tp: numeric("tp", { precision: 14, scale: 6 }).notNull(),
  lot: numeric("lot", { precision: 10, scale: 4 }).notNull(),
  result_r: numeric("result_r", { precision: 8, scale: 2 }),
  followed_rules: boolean("followed_rules").notNull().default(true),
  mood: text("mood").notNull().default("calm"),
  platform: text("platform").notNull().default("TradingView Replay"),
  notes: text("notes").notNull().default(""),
  strategy_version_id: uuid("strategy_version_id"),
  mistake_tags: jsonb("mistake_tags").$type<string[]>().notNull().default([]),
  flags: jsonb("flags").$type<string[]>().notNull().default([]),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const dailyLogs = pgTable(
  "daily_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id").notNull(),
    log_date: date("log_date").notNull(),
    outcome: text("outcome").notNull(),
    note: text("note").notNull().default(""),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("daily_logs_user_date_idx").on(table.user_id, table.log_date)],
);

export const notes = pgTable("notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  user_id: uuid("user_id").notNull(),
  title: text("title").notNull(),
  body_md: text("body_md").notNull().default(""),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  linked_day: integer("linked_day"),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const notificationPrefs = pgTable("notification_prefs", {
  user_id: uuid("user_id").primaryKey(),
  telegram_chat_id: text("telegram_chat_id"),
  daily_time: text("daily_time").notNull().default("09:00"),
  journal_time: text("journal_time").notNull().default("22:00"),
  weekly_on: text("weekly_on").notNull().default("sunday"),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const goLiveItems = pgTable(
  "go_live_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id").notNull(),
    key: text("key").notNull(),
    checked: boolean("checked").notNull().default(false),
    note: text("note").notNull().default(""),
    checked_at: timestamp("checked_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("go_live_user_key_idx").on(table.user_id, table.key)],
);

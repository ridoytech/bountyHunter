-- Bounty Hunter (Forex Mastery OS) — Phase 0 Initial Schema + RLS
-- Run in Supabase SQL Editor or via migration pipeline.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY,
  display_name text NOT NULL DEFAULT 'Trader',
  start_date date NOT NULL DEFAULT '2026-12-20',
  timezone text NOT NULL DEFAULT 'Asia/Dhaka',
  locale text NOT NULL DEFAULT 'bn',
  balance_demo numeric(14,2) NOT NULL DEFAULT 1000.00,
  risk_pct numeric(5,2) NOT NULL DEFAULT 1.00,
  daily_loss_limit_pct numeric(5,2) NOT NULL DEFAULT 2.00,
  weekly_loss_limit_pct numeric(5,2) NOT NULL DEFAULT 5.00,
  cooldown_minutes integer NOT NULL DEFAULT 60,
  consecutive_loss_plan_md text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roadmap_weeks (
  id serial PRIMARY KEY,
  week_no integer NOT NULL UNIQUE,
  phase text NOT NULL,
  title text NOT NULL,
  goal text NOT NULL,
  checkpoint_text text NOT NULL
);

CREATE TABLE IF NOT EXISTS roadmap_days (
  id serial PRIMARY KEY,
  day_no integer NOT NULL UNIQUE,
  week_id integer NOT NULL REFERENCES roadmap_weeks(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  exercise text NOT NULL,
  is_review boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS day_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  day_no integer NOT NULL,
  done_at timestamptz,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, day_no)
);

CREATE TABLE IF NOT EXISTS week_checkpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  week_no integer NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  reason text NOT NULL DEFAULT '',
  passed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_no)
);

CREATE TABLE IF NOT EXISTS strategy_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  version text NOT NULL,
  rules_md text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  frozen_at timestamptz,
  change_reason text NOT NULL DEFAULT '',
  evidence_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  parent_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journal_trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  trade_date timestamptz NOT NULL,
  pair text NOT NULL,
  side text NOT NULL,
  setup text NOT NULL DEFAULT '',
  entry numeric(14,6) NOT NULL,
  sl numeric(14,6) NOT NULL,
  tp numeric(14,6) NOT NULL,
  lot numeric(10,4) NOT NULL,
  result_r numeric(8,2),
  followed_rules boolean NOT NULL DEFAULT true,
  mood text NOT NULL DEFAULT 'calm',
  platform text NOT NULL DEFAULT 'TradingView Replay',
  notes text NOT NULL DEFAULT '',
  strategy_version_id uuid,
  mistake_tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  log_date date NOT NULL,
  outcome text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, log_date)
);

CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL DEFAULT '',
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  linked_day integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notification_prefs (
  user_id uuid PRIMARY KEY,
  telegram_chat_id text,
  daily_time text NOT NULL DEFAULT '09:00',
  journal_time text NOT NULL DEFAULT '22:00',
  weekly_on text NOT NULL DEFAULT 'sunday',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS go_live_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  key text NOT NULL,
  checked boolean NOT NULL DEFAULT false,
  note text NOT NULL DEFAULT '',
  checked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, key)
);

-- Enable RLS on every table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE day_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE week_checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_prefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE go_live_items ENABLE ROW LEVEL SECURITY;

-- Public read access for shared roadmap seed tables
DROP POLICY IF EXISTS "roadmap_weeks_read" ON roadmap_weeks;
CREATE POLICY "roadmap_weeks_read" ON roadmap_weeks FOR SELECT USING (true);

DROP POLICY IF EXISTS "roadmap_days_read" ON roadmap_days;
CREATE POLICY "roadmap_days_read" ON roadmap_days FOR SELECT USING (true);

-- User-scoped RLS policies
DROP POLICY IF EXISTS "profiles_own" ON profiles;
CREATE POLICY "profiles_own" ON profiles
  FOR ALL USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "day_progress_own" ON day_progress;
CREATE POLICY "day_progress_own" ON day_progress
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "week_checkpoints_own" ON week_checkpoints;
CREATE POLICY "week_checkpoints_own" ON week_checkpoints
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "strategy_versions_own" ON strategy_versions;
CREATE POLICY "strategy_versions_own" ON strategy_versions
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "journal_trades_own" ON journal_trades;
CREATE POLICY "journal_trades_own" ON journal_trades
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "daily_logs_own" ON daily_logs;
CREATE POLICY "daily_logs_own" ON daily_logs
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notes_own" ON notes;
CREATE POLICY "notes_own" ON notes
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notification_prefs_own" ON notification_prefs;
CREATE POLICY "notification_prefs_own" ON notification_prefs
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "go_live_items_own" ON go_live_items;
CREATE POLICY "go_live_items_own" ON go_live_items
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Auto-create profile row when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'Trader'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

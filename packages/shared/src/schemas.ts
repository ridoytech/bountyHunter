import { z } from "zod";

export const localeSchema = z.enum(["bn", "en"]);
export type Locale = z.infer<typeof localeSchema>;

export const themeSchema = z.enum(["dark", "light", "system"]);
export type ThemeMode = z.infer<typeof themeSchema>;

export const DEFAULT_START_DATE = "2026-12-20";
export const DEFAULT_TIMEZONE = "Asia/Dhaka";

export const profileUpdateSchema = z.object({
  display_name: z.string().trim().min(1).max(80).optional(),
  start_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
    .optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  locale: localeSchema.optional(),
  balance_demo: z.number().finite().positive().max(100_000_000).optional(),
  risk_pct: z.number().finite().min(0.1).max(5).optional(),
  daily_loss_limit_pct: z.number().finite().min(0.5).max(20).optional(),
  weekly_loss_limit_pct: z.number().finite().min(1).max(40).optional(),
  cooldown_minutes: z.number().int().min(5).max(1440).optional(),
  consecutive_loss_plan_md: z.string().max(4000).optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export const profileSchema = z.object({
  id: z.string().uuid(),
  display_name: z.string(),
  start_date: z.string(),
  timezone: z.string(),
  locale: localeSchema,
  balance_demo: z.number(),
  risk_pct: z.number(),
  daily_loss_limit_pct: z.number(),
  weekly_loss_limit_pct: z.number(),
  cooldown_minutes: z.number().int(),
  consecutive_loss_plan_md: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Profile = z.infer<typeof profileSchema>;

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.string(),
  timestamp: z.string(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const problemDetailSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string(),
  instance: z.string().optional(),
});

export type ProblemDetail = z.infer<typeof problemDetailSchema>;

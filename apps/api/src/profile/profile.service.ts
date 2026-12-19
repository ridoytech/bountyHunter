import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { profiles } from "@bounty/db";
import type { ProfileUpdateInput } from "@bounty/shared";

@Injectable()
export class ProfileService {
  private getDb() {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new ServiceUnavailableException(
        "Database connection is not configured yet.",
      );
    }
    const client = postgres(url, { max: 1 });
    return { db: drizzle(client), client };
  }

  async getOrCreate(userId: string) {
    const { db, client } = this.getDb();
    try {
      const existing = await db
        .select()
        .from(profiles)
        .where(eq(profiles.id, userId))
        .limit(1);

      if (existing[0]) {
        return this.serialize(existing[0]);
      }

      const [created] = await db
        .insert(profiles)
        .values({ id: userId })
        .returning();

      if (!created) {
        throw new Error("Could not create profile row");
      }
      return this.serialize(created);
    } finally {
      await client.end();
    }
  }

  async update(userId: string, input: ProfileUpdateInput) {
    const { db, client } = this.getDb();
    try {
      await this.getOrCreate(userId);
      const patch: Record<string, unknown> = { updated_at: new Date() };
      if (input.display_name !== undefined) patch.display_name = input.display_name;
      if (input.start_date !== undefined) patch.start_date = input.start_date;
      if (input.timezone !== undefined) patch.timezone = input.timezone;
      if (input.locale !== undefined) patch.locale = input.locale;
      if (input.balance_demo !== undefined)
        patch.balance_demo = input.balance_demo.toFixed(2);
      if (input.risk_pct !== undefined)
        patch.risk_pct = input.risk_pct.toFixed(2);
      if (input.daily_loss_limit_pct !== undefined)
        patch.daily_loss_limit_pct = input.daily_loss_limit_pct.toFixed(2);
      if (input.weekly_loss_limit_pct !== undefined)
        patch.weekly_loss_limit_pct = input.weekly_loss_limit_pct.toFixed(2);
      if (input.cooldown_minutes !== undefined)
        patch.cooldown_minutes = input.cooldown_minutes;
      if (input.consecutive_loss_plan_md !== undefined)
        patch.consecutive_loss_plan_md = input.consecutive_loss_plan_md;

      const [updated] = await db
        .update(profiles)
        .set(patch)
        .where(eq(profiles.id, userId))
        .returning();

      if (!updated) {
        throw new Error("Could not update profile row");
      }
      return this.serialize(updated);
    } finally {
      await client.end();
    }
  }

  private serialize(row: typeof profiles.$inferSelect) {
    return {
      id: row.id,
      display_name: row.display_name,
      start_date: String(row.start_date),
      timezone: row.timezone,
      locale: row.locale === "en" ? ("en" as const) : ("bn" as const),
      balance_demo: Number(row.balance_demo),
      risk_pct: Number(row.risk_pct),
      daily_loss_limit_pct: Number(row.daily_loss_limit_pct),
      weekly_loss_limit_pct: Number(row.weekly_loss_limit_pct),
      cooldown_minutes: row.cooldown_minutes,
      consecutive_loss_plan_md: row.consecutive_loss_plan_md,
      created_at: row.created_at.toISOString(),
      updated_at: row.updated_at.toISOString(),
    };
  }
}

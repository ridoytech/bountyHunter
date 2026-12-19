import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { roadmapDays, roadmapWeeks } from "./schema/index.js";

interface SeedWeek {
  week_no: number;
  phase: string;
  title: string;
  goal: string;
  checkpoint_text: string;
}

interface SeedDay {
  day_no: number;
  week_no: number;
  title: string;
  body: string;
  exercise: string;
  is_review: boolean;
}

interface SeedData {
  weeks: SeedWeek[];
  days: SeedDay[];
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to run seed");
  }

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const seedPath = path.resolve(__dirname, "../seed/roadmap.json");
  const raw = fs.readFileSync(seedPath, "utf-8");
  const data = JSON.parse(raw) as SeedData;

  const client = postgres(databaseUrl, { max: 1 });
  const db = drizzle(client);

  const weekIdByNo = new Map<number, number>();

  for (const w of data.weeks) {
    const [row] = await db
      .insert(roadmapWeeks)
      .values(w)
      .onConflictDoUpdate({
        target: roadmapWeeks.week_no,
        set: {
          phase: w.phase,
          title: w.title,
          goal: w.goal,
          checkpoint_text: w.checkpoint_text,
        },
      })
      .returning({ id: roadmapWeeks.id, week_no: roadmapWeeks.week_no });

    if (row) {
      weekIdByNo.set(row.week_no, row.id);
    }
  }

  for (const d of data.days) {
    const weekId = weekIdByNo.get(d.week_no);
    if (!weekId) {
      throw new Error(`Missing week_id for week_no=${d.week_no}`);
    }
    await db
      .insert(roadmapDays)
      .values({
        day_no: d.day_no,
        week_id: weekId,
        title: d.title,
        body: d.body,
        exercise: d.exercise,
        is_review: d.is_review,
      })
      .onConflictDoUpdate({
        target: roadmapDays.day_no,
        set: {
          week_id: weekId,
          title: d.title,
          body: d.body,
          exercise: d.exercise,
          is_review: d.is_review,
        },
      });
  }

  console.log(`Seeded ${data.weeks.length} weeks and ${data.days.length} days.`);
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

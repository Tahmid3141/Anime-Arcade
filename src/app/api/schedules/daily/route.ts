import { handleSchedule } from "@vercel/schedules";
import { and, count, gte, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { analyticsDailyRollups, analyticsEvents } from "@/db/schema";
import { refreshYouTubeMetadata } from "@/lib/youtube";

export const runtime = "nodejs";
export const POST = handleSchedule(async (metadata) => {
  const db = getDb();
  const dhakaDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date());
  const date = new Date(`${dhakaDate}T00:00:00+06:00`);
  date.setUTCDate(date.getUTCDate() - 1);
  const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);
  const [eventRows] = await db.select({ total: count() }).from(analyticsEvents)
    .where(and(gte(analyticsEvents.createdAt, date), lt(analyticsEvents.createdAt, nextDate)));
  await db.insert(analyticsDailyRollups).values({ date, metricKey: "events_total", dimension: "all", count: Number(eventRows?.total ?? 0) })
    .onConflictDoUpdate({ target: [analyticsDailyRollups.date, analyticsDailyRollups.metricKey, analyticsDailyRollups.dimension], set: { count: Number(eventRows?.total ?? 0), metadata: { schedule: metadata.name } } });
  const refreshed = await refreshYouTubeMetadata();
  console.info("Daily Anime Arcade scheduled refresh complete", { schedule: metadata.name, refreshed, eventCount: Number(eventRows?.total ?? 0) });
});
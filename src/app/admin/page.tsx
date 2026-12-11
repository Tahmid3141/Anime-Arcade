import { redirect } from "next/navigation";
import { desc, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { analyticsEvents, inquiries, projects, siteSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/admin";
import { getRedis } from "@/lib/redis";
import { AdminStudio } from "@/components/admin-studio";

export const dynamic = "force-dynamic";
export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const db = getDb();
  const toolName = sql<string>`coalesce(${analyticsEvents.properties}->>'tool', '')`;
  const [projectRows, inquiryRows, [eventTotal], [settingsRow], topProjectClicks, topToolClicks] = await Promise.all([
    db.select().from(projects).orderBy(projects.sortOrder),
    db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(100),
    db.select({ total: count() }).from(analyticsEvents),
    db.select().from(siteSettings).limit(1),
    db.select({ title: projects.title, clicks: count() }).from(analyticsEvents)
      .innerJoin(projects, eq(analyticsEvents.projectId, projects.id))
      .where(eq(analyticsEvents.eventName, "project_play"))
      .groupBy(projects.id, projects.title).orderBy(desc(count())).limit(5),
    db.select({ name: toolName, clicks: count() }).from(analyticsEvents)
      .where(eq(analyticsEvents.eventName, "tool_filter_click"))
      .groupBy(toolName).orderBy(desc(count())).limit(5)
  ]);
  let activeVisitors: number | null = null;
  try {
    const redis = getRedis();
    await redis.zremrangebyscore("aa:presence:active", 0, Date.now() - 90_000);
    activeVisitors = await redis.zcard("aa:presence:active");
  } catch (error) { console.error("Upstash presence metric unavailable", error); }
  return <main className="admin-shell"><div className="container"><AdminStudio
    adminName={session.user.name} projects={projectRows} inquiries={inquiryRows}
    eventTotal={Number(eventTotal?.total ?? 0)} activeVisitors={activeVisitors}
    topProjectClicks={topProjectClicks.map((row) => ({ title: row.title, clicks: Number(row.clicks) }))}
    topToolClicks={topToolClicks.filter((row) => row.name).map((row) => ({ name: row.name, clicks: Number(row.clicks) }))}
    settings={settingsRow ?? { showreelYoutubeUrl: null, availabilityStatus: "available", contactEmail: null, whatsappHandle: null, discordHandle: null, defaultTheme: "arcade-obsidian" }}
  /></div></main>;
}
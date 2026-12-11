import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, siteSettings, editorTools } from "@/db/schema";

export async function getPortfolioData() {
  const db = getDb();
  const [projectRows, settingRows, toolRows] = await Promise.all([
    db.select().from(projects).where(eq(projects.isPublished, true)).orderBy(asc(projects.sortOrder)),
    db.select().from(siteSettings).limit(1),
    db.select().from(editorTools).orderBy(asc(editorTools.sortOrder))
  ]);
  const settings = settingRows[0] ?? {
    channelName: "Anime Arcade 2.0", channelHandle: "@AnimeArcade-NDC",
    channelUrl: "https://www.youtube.com/@AnimeArcade-NDC", showreelYoutubeUrl: null,
    availabilityStatus: "available" as const, contactEmail: process.env.PUBLIC_CONTACT_EMAIL ?? null,
    whatsappHandle: process.env.PUBLIC_WHATSAPP_HANDLE ?? null, discordHandle: process.env.PUBLIC_DISCORD_HANDLE ?? null,
    defaultTheme: "arcade-obsidian"
  };
  return { projects: projectRows, settings, tools: toolRows };
}

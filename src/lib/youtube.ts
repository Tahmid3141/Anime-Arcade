import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects } from "@/db/schema";

export async function refreshYouTubeMetadata() {
  const key = process.env.YOUTUBE_DATA_API_KEY;
  if (!key) throw new Error("YOUTUBE_DATA_API_KEY is required for scheduled YouTube metadata refresh.");
  const db = getDb();
  const items = await db.select({ id: projects.id, youtubeId: projects.youtubeId }).from(projects).where(eq(projects.isPublished, true));
  const ids = [...new Set(items.map((item) => item.youtubeId))];
  let updated = 0;
  for (let index = 0; index < ids.length; index += 50) {
    const batch = ids.slice(index, index + 50);
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "statistics,snippet,contentDetails");
    url.searchParams.set("id", batch.join(","));
    url.searchParams.set("key", key);
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`YouTube Data API failed (${response.status}).`);
    const payload = await response.json() as { items?: Array<{ id: string; statistics?: { viewCount?: string } }> };
    for (const video of payload.items ?? []) {
      const count = Number(video.statistics?.viewCount ?? 0);
      const matches = items.filter((item) => item.youtubeId === video.id);
      for (const match of matches) {
        await db.update(projects).set({ viewCount: count, viewCountDisplay: formatViews(count), updatedAt: new Date() }).where(eq(projects.id, match.id));
        updated += 1;
      }
    }
  }
  return { checked: ids.length, updated };
}

export function formatViews(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return String(value);
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin";
import { extractYouTubeId } from "@/lib/project-utils";

export const runtime = "nodejs";
const schema = z.object({
  title: z.string().trim().min(2).max(180), slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  youtubeUrl: z.url(), format: z.enum(["showreel", "short_9_16", "video_16_9"]),
  category: z.enum(["anime_amv", "viral_short", "long_form", "commercial", "motion_graphics"]),
  toolsUsed: z.array(z.string().max(60)).max(12).default([]), viewCount: z.number().int().min(0).default(0),
  durationLabel: z.string().max(40).optional(), customThumbnailUrl: z.union([z.url(), z.literal("")]).optional(),
  roleDescription: z.string().max(1200).default("Creator edit for Anime Arcade."),
  editingBreakdown: z.string().max(5000).default("Production notes have not been added yet."),
  isFeatured: z.boolean().default(false), isShowreel: z.boolean().default(false),
  sortOrder: z.number().int().default(0), isPublished: z.boolean().default(true)
});
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid project details.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    const data = parsed.data;
    const youtubeId = extractYouTubeId(data.youtubeUrl);
    if (!youtubeId) return NextResponse.json({ error: "The URL must be a YouTube video, Shorts or embed link." }, { status: 400 });
    if (data.isShowreel) await getDb().update(projects).set({ isShowreel: false }).where(eq(projects.isShowreel, true));
    const [created] = await getDb().insert(projects).values({ ...data, youtubeId, viewCountDisplay: formatViews(data.viewCount), customThumbnailUrl: data.customThumbnailUrl || null, durationLabel: data.durationLabel || null }).returning({ id: projects.id, slug: projects.slug });
    return NextResponse.json({ ok: true, project: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    console.error("Project creation failed", error);
    return NextResponse.json({ error: "Could not create the project. Check for duplicate slugs." }, { status: 500 });
  }
}
function formatViews(value: number) { if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`; if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`; return String(value); }
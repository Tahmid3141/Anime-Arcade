import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { extractYouTubeId } from "@/lib/project-utils";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
const schema = z.object({
  title: z.string().trim().min(2).max(180).optional(), slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  youtubeUrl: z.url().optional(), format: z.enum(["showreel", "short_9_16", "video_16_9"]).optional(),
  category: z.enum(["anime_amv", "viral_short", "long_form", "commercial", "motion_graphics"]).optional(),
  durationLabel: z.string().max(40).optional(), isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(), isShowreel: z.boolean().optional(), sortOrder: z.number().int().optional(),
  toolsUsed: z.array(z.string().max(60)).max(12).optional(), roleDescription: z.string().max(1200).optional(),
  editingBreakdown: z.string().max(5000).optional(), viewCount: z.number().int().min(0).optional(),
  customThumbnailUrl: z.union([z.url(), z.literal("")]).optional()
});
export async function PATCH(request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid project update." }, { status: 400 });
    const data = parsed.data;
    const youtubeId = data.youtubeUrl ? extractYouTubeId(data.youtubeUrl) : undefined;
    if (data.youtubeUrl && !youtubeId) return NextResponse.json({ error: "The URL must be a YouTube video, Shorts or embed link." }, { status: 400 });
    const { youtubeUrl: _youtubeUrl, ...editableFields } = data;
    void _youtubeUrl;
    const patch = {
      ...editableFields,
      ...(youtubeId ? { youtubeId } : {}),
      ...(data.viewCount !== undefined ? { viewCountDisplay: formatViews(data.viewCount) } : {}),
      ...(data.durationLabel !== undefined ? { durationLabel: data.durationLabel || null } : {}),
      ...(data.customThumbnailUrl !== undefined ? { customThumbnailUrl: data.customThumbnailUrl || null } : {}),
      updatedAt: new Date()
    };
    if (patch.isShowreel) await getDb().update(projects).set({ isShowreel: false }).where(eq(projects.isShowreel, true));
    const [updated] = await getDb().update(projects).set(patch).where(eq(projects.id, id)).returning({ id: projects.id });
    if (!updated) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    console.error("Project update failed", error);
    return NextResponse.json({ error: "Could not update project." }, { status: 500 });
  }
}
export async function DELETE(_request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const [deleted] = await getDb().delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
    if (!deleted) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    return NextResponse.json({ error: "Could not delete project." }, { status: 500 });
  }
}
function formatViews(value: number) { if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`; if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`; return String(value); }

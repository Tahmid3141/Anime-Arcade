import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { extractYouTubeId } from "@/lib/project-utils";

export const runtime = "nodejs";
const schema = z.object({
  showreelYoutubeUrl: z.union([z.url(), z.literal("")]).optional(),
  availabilityStatus: z.enum(["available", "limited", "booked"]).optional(),
  contactEmail: z.union([z.email(), z.literal("")]).optional(),
  whatsappHandle: z.string().max(80).optional(), discordHandle: z.string().max(100).optional(),
  defaultTheme: z.enum(["arcade-obsidian", "editorial-light", "high-contrast"]).optional()
});
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
    const data = parsed.data;
    if (data.showreelYoutubeUrl && !extractYouTubeId(data.showreelYoutubeUrl)) {
      return NextResponse.json({ error: "Showreel must be a YouTube video, Shorts or embed URL." }, { status: 400 });
    }
    const patch = {
      ...(data.showreelYoutubeUrl !== undefined ? { showreelYoutubeUrl: data.showreelYoutubeUrl || null } : {}),
      ...(data.availabilityStatus !== undefined ? { availabilityStatus: data.availabilityStatus } : {}),
      ...(data.contactEmail !== undefined ? { contactEmail: data.contactEmail || null } : {}),
      ...(data.whatsappHandle !== undefined ? { whatsappHandle: data.whatsappHandle || null } : {}),
      ...(data.discordHandle !== undefined ? { discordHandle: data.discordHandle || null } : {}),
      ...(data.defaultTheme !== undefined ? { defaultTheme: data.defaultTheme } : {}),
      updatedAt: new Date()
    };
    const db = getDb();
    const [existing] = await db.select({ id: siteSettings.id }).from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    if (existing) await db.update(siteSettings).set(patch).where(eq(siteSettings.id, 1));
    else await db.insert(siteSettings).values({ id: 1, ...patch });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    console.error("Settings update failed", error);
    return NextResponse.json({ error: "Could not save settings." }, { status: 500 });
  }
}
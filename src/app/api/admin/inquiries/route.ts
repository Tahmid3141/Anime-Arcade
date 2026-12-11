import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";
const schema = z.object({ inquiryId: z.string().uuid(), status: z.enum(["new", "reviewed", "quoted", "booked", "archived"]) });
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid inquiry status." }, { status: 400 });
    await getDb().update(inquiries).set({ status: parsed.data.status, updatedAt: new Date() }).where(eq(inquiries.id, parsed.data.inquiryId));
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    return NextResponse.json({ error: "Could not update inquiry." }, { status: 500 });
  }
}
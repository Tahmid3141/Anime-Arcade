import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { inquiries, inquiryMessages } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { getEmailFrom, getResend } from "@/lib/email";
import { emitMetric } from "@/lib/analytics";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
const schema = z.object({ body: z.string().trim().min(2).max(8000) });
export async function POST(request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Reply must contain at least 2 characters." }, { status: 400 });
    const [inquiry] = await getDb().select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
    if (!inquiry) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    const result = await getResend().emails.send({
      from: getEmailFrom(), to: inquiry.clientEmail, subject: `Re: your Anime Arcade project inquiry ${inquiry.inquiryNumber}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.7;color:#171923;white-space:pre-wrap">${escapeHtml(parsed.data.body)}<hr><p style="color:#697082;font-size:12px">Anime Arcade 2.0 · Dhaka, Bangladesh (GMT+6)</p></div>`
    });
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 502 });
    await getDb().insert(inquiryMessages).values({ inquiryId: id, senderType: "admin", body: parsed.data.body, emailMessageId: result.data?.id ?? null });
    await getDb().update(inquiries).set({ status: "quoted", updatedAt: new Date() }).where(eq(inquiries.id, id));
    emitMetric("admin_reply_sent", 1, { channel: "email" });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    console.error("Admin reply failed", error);
    return NextResponse.json({ error: "Could not send reply." }, { status: 500 });
  }
}
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char); }
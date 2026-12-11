import { NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { getDb } from "@/db";
import { inquiries, inquiryMessages } from "@/db/schema";
import { getRedis } from "@/lib/redis";
import { getEmailFrom, getResend } from "@/lib/email";
import { inquiryInputSchema } from "@/lib/inquiry-schema";
import { emitMetric } from "@/lib/analytics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const startedAt = performance.now();
  try {
    const origin = request.headers.get("origin");
    const expectedOrigin = process.env.BETTER_AUTH_URL;
    if (origin && expectedOrigin && new URL(origin).origin !== new URL(expectedOrigin).origin) {
      return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });
    }
    const parsed = inquiryInputSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please review the highlighted fields and try again.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    const payload = parsed.data;
    const redis = getRedis();
    const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 h"), prefix: "aa:inquiry:rate" });
    const rate = await limiter.limit(payload.visitorId);
    if (!rate.success) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });

    const duplicateKey = `aa:inquiry:dedupe:${payload.visitorId}`;
    const reserved = await redis.set(duplicateKey, "1", { nx: true, ex: 600 });
    if (reserved !== "OK") return NextResponse.json({ error: "A recent inquiry was already received from this browser. Please wait a few minutes before sending another." }, { status: 409 });

    const db = getDb();
    const now = new Date();
    const stamp = now.toISOString().slice(0, 10).replaceAll("-", "");
    const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 4).toUpperCase();
    const inquiryNumber = `INQ-${stamp}-${suffix}`;
    let inquiryId = "";
    try {
      const [created] = await db.insert(inquiries).values({
        inquiryNumber, clientName: payload.clientName, clientEmail: payload.clientEmail,
        contactHandle: payload.contactHandle || null, projectType: payload.projectType,
        budgetRange: payload.budgetRange || null, turnaroundNeeds: payload.turnaroundNeeds || null,
        referenceUrl: payload.referenceUrl || null, brief: payload.brief, visitorId: payload.visitorId,
        utmSource: payload.utmSource || null
      }).returning({ id: inquiries.id });
      inquiryId = created.id;
      await db.insert(inquiryMessages).values({ inquiryId, senderType: "client", body: payload.brief });
    } catch (error) {
      await redis.del(duplicateKey);
      throw error;
    }

    let emailSent = false;
    let adminNotified: boolean | null = null;
    try {
      const resend = getResend();
      const from = getEmailFrom();
      const adminEmail = process.env.ADMIN_NOTIFY_EMAIL;
      const confirmation = await resend.emails.send({
        from, to: payload.clientEmail, subject: `We received your project inquiry · ${inquiryNumber}`,
        html: `<div style="font-family:Arial,sans-serif;line-height:1.7;color:#171923"><h2>Thanks, ${escapeHtml(payload.clientName)}.</h2><p>Your project inquiry <b>${inquiryNumber}</b> has reached Anime Arcade 2.0.</p><p>I will review your brief and reply with next steps. You can reply directly to this email if you need to add context.</p><hr><p style="color:#697082;font-size:12px">Anime Arcade 2.0 · Dhaka, Bangladesh (GMT+6)</p></div>`
      });
      if (confirmation.error) throw new Error(confirmation.error.message);
      emailSent = true;
      if (adminEmail) {
        const notification = await resend.emails.send({
          from, to: adminEmail, subject: `New project inquiry · ${inquiryNumber}`,
          replyTo: payload.clientEmail,
          html: `<div style="font-family:Arial,sans-serif;line-height:1.7;color:#171923"><h2>New inquiry ${inquiryNumber}</h2><p><b>${escapeHtml(payload.clientName)}</b> · ${escapeHtml(payload.clientEmail)}</p><p>Type: ${escapeHtml(payload.projectType)}</p><p>Contact: ${escapeHtml(payload.contactHandle || "Not provided")}</p><p>${escapeHtml(payload.brief)}</p><p>${escapeHtml(payload.referenceUrl || "No reference link")}</p></div>`
        });
        adminNotified = !notification.error;
        if (notification.error) console.error("Client confirmation was sent, but the admin notification failed", notification.error);
      }
    } catch (emailError) {
      console.error("Inquiry was stored but the client confirmation email failed", emailError);
    }
    emitMetric("inquiry_submitted", 1, { projectType: payload.projectType, confirmation: emailSent ? "sent" : "failed", adminNotification: adminNotified === null ? "not_configured" : adminNotified ? "sent" : "failed" });
    emitMetric("inquiry_submit_duration_ms", performance.now() - startedAt, { outcome: "stored" });
    return NextResponse.json({ ok: true, inquiryNumber, emailSent }, { status: 201 });
  } catch (error) {
    console.error("Inquiry submission failed", error);
    return NextResponse.json({ error: "The inquiry service is temporarily unavailable. Please keep your details and try again." }, { status: 503 });
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { analyticsEvents } from "@/db/schema";
import { emitMetric } from "@/lib/analytics";
import { z } from "zod";

export const runtime = "nodejs";
const eventSchema = z.object({
  eventName: z.enum(["showreel_play", "project_play", "project_modal_open", "format_filter_click", "tool_filter_click", "inquiry_started", "inquiry_submitted", "rage_click", "dead_click"]),
  visitorId: z.string().uuid(), sessionId: z.string().uuid(), pagePath: z.string().max(500).default("/"),
  deviceType: z.string().max(30).optional(), referrerChannel: z.string().max(160).optional(), utmSource: z.string().max(120).optional(),
  projectId: z.string().uuid().optional(), properties: z.record(z.string(), z.unknown()).default({})
});
const payloadSchema = z.union([eventSchema, z.array(eventSchema).min(1).max(50)]);

export async function POST(request: Request) {
  try {
    const parsed = payloadSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
    const events = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
    await getDb().insert(analyticsEvents).values(events.map((event) => ({
      eventName: event.eventName, visitorId: event.visitorId, sessionId: event.sessionId,
      pagePath: event.pagePath, deviceType: event.deviceType ?? null, referrerChannel: event.referrerChannel ?? null,
      utmSource: event.utmSource ?? null, projectId: event.projectId ?? null, properties: event.properties
    })));
    for (const event of events) {
      if (["showreel_play", "project_play", "inquiry_submitted"].includes(event.eventName)) {
        emitMetric(event.eventName, 1, { device: event.deviceType ?? "unknown" });
      }
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Analytics event write failed", error);
    return NextResponse.json({ error: "Analytics unavailable." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";
import { z } from "zod";

export const runtime = "nodejs";
const schema = z.object({ visitorId: z.string().uuid() });
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid visitor." }, { status: 400 });
    const redis = getRedis();
    const key = "aa:presence:active";
    const now = Date.now();
    await redis.zadd(key, { score: now, member: parsed.data.visitorId });
    await redis.zremrangebyscore(key, 0, now - 90_000);
    await redis.expire(key, 120);
    const activeVisitors = await redis.zcard(key);
    return NextResponse.json({ activeVisitors });
  } catch (error) {
    console.error("Presence update failed", error);
    return NextResponse.json({ error: "Presence unavailable." }, { status: 503 });
  }
}
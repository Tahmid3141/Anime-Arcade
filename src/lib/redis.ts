import { Redis } from "@upstash/redis";
let client: Redis | undefined;
export function getRedis() {
  if (client) return client;
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error("Upstash Redis is not configured. Provision the Upstash integration and pull environment variables.");
  }
  client = Redis.fromEnv();
  return client;
}

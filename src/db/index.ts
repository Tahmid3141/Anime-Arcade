import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function createDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing. Provision Neon and run `vercel env pull .env.local --yes`.");
  }
  const sql = neon(connectionString);
  return drizzle(sql, { schema });
}

let database: ReturnType<typeof createDatabase> | undefined;

/** Lazy database initialization; no Proxy wrapper and no connection until first query. */
export function getDb() {
  database ??= createDatabase();
  return database;
}

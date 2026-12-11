import type { VercelConfig } from "@vercel/config/v1";

/**
 * Vercel Schedules (beta) owns scheduled work; this deliberately does not use
 * the legacy `crons` configuration. @vercel/config 0.13+ types Schedules.
 */
export const config: VercelConfig = {
  framework: "nextjs",
  buildCommand: "npm run build",
  installCommand: "npm install",
  fluid: true,
  functions: {
    "src/app/api/schedules/daily/route.ts": {
      maxDuration: 60,
      experimentalTriggers: [{ type: "schedule/v1beta" }]
    }
  },
  schedules: {
    dailyPortfolioRefresh: {
      schedule: "15 0 * * *",
      function: "src/app/api/schedules/daily",
      timezone: "Asia/Dhaka"
    }
  }
};
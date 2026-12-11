import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { getDb } from "../src/db";
import { editorTools, projects, siteSettings } from "../src/db/schema";

const shorts = [
  { slug: "when-noob-meets-pro-gintama", title: "When Noob Meets Pro (#gintama #gintamaedit)", youtubeUrl: "https://www.youtube.com/shorts/KUiXKKoFIjk", youtubeId: "KUiXKKoFIjk", viewCount: 31000, viewCountDisplay: "31K", sortOrder: 1 },
  { slug: "one-piece-zoro-and-chopper", title: "One Piece Edit | Zoro And Chopper", youtubeUrl: "https://www.youtube.com/shorts/2dbxcKOX8m8", youtubeId: "2dbxcKOX8m8", viewCount: 19000, viewCountDisplay: "19K", sortOrder: 2 },
  { slug: "princess-nami", title: "Princess Nami (#onepiece #nami)", youtubeUrl: "https://www.youtube.com/shorts/uoUPeG6t-Hc", youtubeId: "uoUPeG6t-Hc", viewCount: 7900, viewCountDisplay: "7.9K", sortOrder: 3 },
  { slug: "one-piece-luffy-was-enraged", title: "One Piece Edit | Luffy was enraged af", youtubeUrl: "https://www.youtube.com/shorts/clExcGRfXAI", youtubeId: "clExcGRfXAI", viewCount: 4600, viewCountDisplay: "4.6K", sortOrder: 4 },
  { slug: "trending-sung-jin-woo", title: "Trending Anime Edit | Sung Jin Woo (#sololeveling)", youtubeUrl: "https://www.youtube.com/shorts/E34RgMkG9Tc", youtubeId: "E34RgMkG9Tc", viewCount: 2900, viewCountDisplay: "2.9K", sortOrder: 5 }
];
const videos = [
  { slug: "charizard-vs-articuno", title: "Charizard Vs Articuno (#pokemon #animeedits)", youtubeUrl: "https://www.youtube.com/watch?v=WMtOqldziI4", youtubeId: "WMtOqldziI4", viewCount: 225, viewCountDisplay: "225", durationLabel: "0:30", sortOrder: 6 },
  { slug: "light-yagami-was-right", title: "Light Yagami Was Right. The World Needs Kira Now.", youtubeUrl: "https://www.youtube.com/watch?v=pjmXFNTpDU0", youtubeId: "pjmXFNTpDU0", viewCount: 164, viewCountDisplay: "164", durationLabel: "0:23", sortOrder: 7 },
  { slug: "heavenly-jumpstyle-luffy", title: "「 HEAVENLY JUMPSTYLE 🪽 」 Monkey D Luffy Edit AMV 4K", youtubeUrl: "https://www.youtube.com/watch?v=5aU8Mg9xl_c", youtubeId: "5aU8Mg9xl_c", viewCount: 147, viewCountDisplay: "147", durationLabel: "0:27", sortOrder: 8 },
  { slug: "team-7-naruto-sasuke-sakura", title: "Team 7 Edit | Naruto, Sasuke, Sakura AMV (2026)", youtubeUrl: "https://www.youtube.com/watch?v=RH2cPv82is4", youtubeId: "RH2cPv82is4", viewCount: 124, viewCountDisplay: "124", durationLabel: "0:54", sortOrder: 9 },
  { slug: "du-math-nobinboron-debate", title: "Rommo Bitorko DU Math NobinBoron (Long-Form Event / Debate Edit)", youtubeUrl: "https://www.youtube.com/watch?v=XhOWA_6wA7s", youtubeId: "XhOWA_6wA7s", viewCount: 121, viewCountDisplay: "121", durationLabel: "33:18", sortOrder: 10 }
];
const breakdown = "Detailed production notes were not included in the source brief. Add confirmed hook strategy, pacing and SFX, color and finishing, and AI-assisted preparation notes in Studio.";

async function main() {
  const db = getDb();
  await db.insert(projects).values([
    ...shorts.map((project) => ({ ...project, format: "short_9_16" as const, category: "viral_short" as const, toolsUsed: [], roleDescription: "Creator edit published on the Anime Arcade YouTube channel.", editingBreakdown: breakdown, isFeatured: project.sortOrder === 1, isShowreel: false, isPublished: true })),
    ...videos.map((project) => ({ ...project, format: "video_16_9" as const, category: project.sortOrder === 10 ? "long_form" as const : "anime_amv" as const, toolsUsed: [], roleDescription: "Creator edit published on the Anime Arcade YouTube channel.", editingBreakdown: breakdown, isFeatured: project.sortOrder === 6, isShowreel: false, isPublished: true }))
  ]).onConflictDoNothing();
  await db.insert(editorTools).values([
    { name: "CapCut", category: "editing_nle", badgeLabel: "CapCut", workflowSummary: "Beat-synced viral pacing, dynamic kinetic captions, speed ramps and high-retention Shorts hooks.", sortOrder: 1 },
    { name: "DaVinci Resolve", category: "color_audio", badgeLabel: "DaVinci Resolve", workflowSummary: "Cinematic color grading, node-based look development, HDR/4K finishing and Fairlight audio sweetening.", sortOrder: 2 },
    { name: "Adobe Premiere Pro", category: "editing_nle", badgeLabel: "Premiere Pro", workflowSummary: "Multi-track long-form storytelling, narrative assembly, timeline organization and sound design.", sortOrder: 3 },
    { name: "ChatGPT", category: "ai_workflow", badgeLabel: "ChatGPT", workflowSummary: "Hook ideation, retention-script structuring, pacing audits, SEO metadata and client brief automation.", sortOrder: 4 },
    { name: "Claude", category: "ai_workflow", badgeLabel: "Claude", workflowSummary: "Hook ideation, retention-script structuring, pacing audits, SEO metadata and client brief automation.", sortOrder: 5 }
  ]).onConflictDoNothing();
  await db.insert(siteSettings).values({ id: 1, channelName: "Anime Arcade 2.0", channelHandle: "@AnimeArcade-NDC", channelUrl: "https://www.youtube.com/@AnimeArcade-NDC", showreelYoutubeUrl: null, availabilityStatus: "available", contactEmail: process.env.PUBLIC_CONTACT_EMAIL || null, whatsappHandle: process.env.PUBLIC_WHATSAPP_HANDLE || null, discordHandle: process.env.PUBLIC_DISCORD_HANDLE || null, defaultTheme: "arcade-obsidian" }).onConflictDoNothing();
  console.info("Anime Arcade seed complete: 10 projects, 5 editor tools and site settings.");
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
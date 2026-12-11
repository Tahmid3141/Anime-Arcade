import { ArrowUpRight, Globe2, MoveUpRight, Sparkles } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { VideoTheater } from "@/components/video-theater";
import { PortfolioShowcase } from "@/components/portfolio-showcase";
import { WorkflowSection, ServicesSection, ContactSection } from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { PresenceTracker } from "@/components/presence-tracker";
import { getPortfolioData } from "@/lib/portfolio";
import { extractYouTubeId } from "@/lib/project-utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { projects, settings, tools } = await getPortfolioData();
  const configuredShowreelId = settings.showreelYoutubeUrl ? extractYouTubeId(settings.showreelYoutubeUrl) : null;
  const configuredShowreel = configuredShowreelId ? {
    id: "configured-showreel", slug: "showreel", title: "Anime Arcade 2.0 — Official Showreel",
    youtubeUrl: settings.showreelYoutubeUrl!, youtubeId: configuredShowreelId, format: "showreel" as const,
    category: "anime_amv" as const, toolsUsed: [], viewCount: 0, viewCountDisplay: "SHOWREEL",
    durationLabel: null, customThumbnailUrl: null
  } : null;
  const heroProject = configuredShowreel ?? projects.find((project) => project.isShowreel) ??
    projects.find((project) => project.youtubeId === "KUiXKKoFIjk") ??
    projects.find((project) => project.format === "video_16_9");
  const shorts = projects.filter((project) => project.format === "short_9_16");
  const combinedViews = shorts.reduce((sum, item) => sum + item.viewCount, 0);
  const totalShorts = combinedViews >= 1000 ? `${(combinedViews / 1000).toFixed(1).replace(/\.0$/, "")}K+` : `${combinedViews}+`;
  return <>
    <PresenceTracker />
    <SiteNav availability={settings.availabilityStatus} defaultTheme={settings.defaultTheme as "arcade-obsidian" | "editorial-light" | "high-contrast"} />
    <main>
      <section className="hero" id="showreel"><div className="container hero-grid">
        <div className="hero-copy"><span className="hero-kicker"><span /> Video editor / AI-assisted creator</span>
          <h1>I edit whatever<br />I find <em>interesting.</em></h1>
          <p className="hero-lede">High-retention anime edits, viral Shorts and <strong>long-form storytelling</strong> — shaped around the moment that makes someone stop scrolling.</p>
          <div className="hero-actions"><a className="button-primary" href="#work">Explore my work <ArrowUpRight size={15} aria-hidden="true" /></a><a className="button-secondary" href="#contact">Book an edit <MoveUpRight size={14} aria-hidden="true" /></a></div>
          <div className="hero-meta"><span><Globe2 size={13} aria-hidden="true" /> Dhaka / GMT+6</span><span><Sparkles size={13} aria-hidden="true" /> Creator-led editing</span><span><span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} /> Remote worldwide</span></div>
        </div>
        <div className="theater-frame"><div className="theater-top"><span className="window-dots"><i /><i /><i /></span><span>FEATURED PLAYBACK / 001</span><span>16:9</span></div>
          {heroProject ? <VideoTheater project={heroProject} label={settings.showreelYoutubeUrl ? "Official showreel" : "Featured edit · hero fallback"} eventName="showreel_play" /> : <div className="project-empty"><strong>No published project yet.</strong>Seed the portfolio catalog to activate the theater.</div>}
          <div className="theater-bottom"><span>ANIME ARCADE 2.0 / SHOWREEL THEATER</span><strong>● READY TO PLAY</strong></div>
        </div>
      </div></section>
      <section className="proof-strip" aria-label="Portfolio highlights"><div className="container proof-grid">
        <div className="proof-item"><strong className="proof-value">31K<span>+</span></strong><span className="proof-label">Top viral Short views</span></div>
        <div className="proof-item"><strong className="proof-value">{totalShorts}</strong><span className="proof-label">Combined top-5 Shorts views</span></div>
        <div className="proof-item"><strong className="proof-value">4K</strong><span className="proof-label">Color-graded AMVs</span></div>
        <div className="proof-item"><strong className="proof-value">33<span>+</span> min</strong><span className="proof-label">Longest featured edit</span></div>
      </div></section>
      <section className="section" id="work"><div className="container"><div className="section-head"><div><span className="eyebrow">Selected work / 2026</span><h2 className="section-title">Different formats.<br /><em style={{ color: "var(--primary)", fontStyle: "normal" }}>One editing mindset.</em></h2><p className="section-copy">A collection of the most-viewed edits from the Anime Arcade channel, with vertical Shorts, anime edits and a longer-form event piece.</p></div><a className="button-secondary" href={settings.channelUrl} target="_blank" rel="noreferrer">Full YouTube channel <ArrowUpRight size={14} aria-hidden="true" /></a></div>
        <PortfolioShowcase projects={projects} tools={tools} />
      </div></section>
      <WorkflowSection />
      <ServicesSection />
      <ContactSection contactEmail={settings.contactEmail} whatsappHandle={settings.whatsappHandle} discordHandle={settings.discordHandle} />
    </main>
    <SiteFooter channelUrl={settings.channelUrl} contactEmail={settings.contactEmail} whatsappHandle={settings.whatsappHandle} discordHandle={settings.discordHandle} />
  </>;
}
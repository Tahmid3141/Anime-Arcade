import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, ArrowUpRight, Film, Wrench } from "lucide-react";
import { getDb } from "@/db";
import { projects, siteSettings } from "@/db/schema";
import { VideoTheater } from "@/components/video-theater";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { PresenceTracker } from "@/components/presence-tracker";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project] = await getDb().select({ title: projects.title }).from(projects).where(eq(projects.slug, slug)).limit(1);
  return { title: project?.title ?? "Project" };
}
export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const db = getDb();
  const [project] = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
  if (!project || !project.isPublished) notFound();
  const [settings] = await db.select().from(siteSettings).limit(1);
  const isShort = project.format === "short_9_16";
  const breakdown = project.editingBreakdown.split("\n").filter(Boolean);
  return <><PresenceTracker /><SiteNav availability={settings?.availabilityStatus ?? "available"} defaultTheme={(settings?.defaultTheme as "arcade-obsidian" | "editorial-light" | "high-contrast" | undefined) ?? "arcade-obsidian"} /><main className="section"><div className="container" style={{ maxWidth: 980 }}>
    <Link href="/#work" className="eyebrow" style={{ marginBottom: 25, display: "inline-flex" }}><ArrowLeft size={13} aria-hidden="true" /> Back to selected work</Link>
    <span className="eyebrow">Project breakdown / {isShort ? "vertical 9:16" : "horizontal 16:9"}</span>
    <h1 className="section-title" style={{ maxWidth: 820, marginBottom: 28 }}>{project.title}</h1>
    <div style={{ maxWidth: isShort ? 430 : 900, marginBottom: 36 }}><VideoTheater project={project} label="Watch project" /></div>
    <div className="proof-grid" style={{ border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden", marginBottom: 42 }}>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 24 }}>{project.viewCountDisplay}</strong><span className="proof-label">Views snapshot</span></div>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 24 }}>{project.durationLabel ?? "Short edit"}</strong><span className="proof-label">Duration</span></div>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 24 }}>{isShort ? "9:16" : "16:9"}</strong><span className="proof-label">Format</span></div>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 24 }}>{project.category.replaceAll("_", " ")}</strong><span className="proof-label">Category</span></div>
    </div>
    <div className="contact-panel" style={{ gridTemplateColumns: "1fr 1fr", padding: 30, marginBottom: 32 }}>
      <div><span className="eyebrow"><Film size={13} aria-hidden="true" /> Role / production context</span><h2 style={{ font: "700 25px/1.2 var(--font-display)", margin: "14px 0" }}>Creator edit</h2><p className="section-copy">{project.roleDescription}</p></div>
      <div><span className="eyebrow"><Wrench size={13} aria-hidden="true" /> Tools used</span>{project.toolsUsed.length ? <div className="tool-cloud">{project.toolsUsed.map((tool) => <span className="tool-chip" key={tool}>{tool}</span>)}</div> : <p className="section-copy">Exact per-project tool credits have not been confirmed yet. They can be added in Studio.</p>}</div>
    </div>
    <section className="admin-panel"><span className="eyebrow">Editing breakdown</span><h2 style={{ marginTop: 12 }}>The cut, behind the cut.</h2>{breakdown.length ? breakdown.map((line, i) => <p className="section-copy" key={i}>{line}</p>) : <p className="section-copy">Production notes are not available for this project yet.</p>}
      <p className="section-copy" style={{ fontSize: 10, marginTop: 20 }}>YouTube view counts are snapshots and can change. Visit the <a href={project.youtubeUrl} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>original video <ArrowUpRight size={11} aria-hidden="true" /></a>.</p></section>
    <div style={{ marginTop: 32 }}><Link className="button-primary" href="/#contact">Start a project <ArrowUpRight size={14} aria-hidden="true" /></Link></div>
  </div></main><SiteFooter channelUrl={settings?.channelUrl ?? "https://www.youtube.com/@AnimeArcade-NDC"} contactEmail={settings?.contactEmail} whatsappHandle={settings?.whatsappHandle} discordHandle={settings?.discordHandle} /></>;
}
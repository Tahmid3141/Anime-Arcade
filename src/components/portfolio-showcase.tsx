"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, Filter, Play } from "lucide-react";
import { track } from "@/lib/tracker";
import { VideoModal } from "@/components/video-modal";

type Project = {
  id: string; slug: string; title: string; youtubeUrl: string; youtubeId: string;
  format: "showreel" | "short_9_16" | "video_16_9"; category: string; toolsUsed: string[];
  viewCount: number; viewCountDisplay: string; durationLabel: string | null; customThumbnailUrl: string | null;
};
type Tool = { name: string; badgeLabel: string };

export function PortfolioShowcase({ projects, tools }: { projects: Project[]; tools: Tool[] }) {
  const [format, setFormat] = useState<"all" | "short_9_16" | "video_16_9">("all");
  const [tool, setTool] = useState("all");
  const filtered = useMemo(() => projects.filter((p) => {
    const formatOk = format === "all" || p.format === format;
    const toolOk = tool === "all" || p.toolsUsed.includes(tool);
    return formatOk && toolOk;
  }), [projects, format, tool]);
  const visibleShorts = filtered.filter((p) => p.format === "short_9_16");
  const visibleVideos = filtered.filter((p) => p.format === "video_16_9" || p.format === "showreel");
  function selectFormat(value: "all" | "short_9_16" | "video_16_9") { setFormat(value); track("format_filter_click", { format: value }); }
  function selectTool(value: string) { setTool(value); track("tool_filter_click", { tool: value }); }
  return <>
    <div className="filter-row" aria-label="Portfolio filters">
      <span className="filter-label"><Filter size={13} aria-hidden="true" /> Filter work</span>
      <select className="filter-select" aria-label="Filter by format" value={format} onChange={(e) => selectFormat(e.target.value as typeof format)}>
        <option value="all">All formats</option><option value="short_9_16">Shorts 9:16</option><option value="video_16_9">Videos 16:9</option>
      </select>
      <select className="filter-select" aria-label="Filter by editing tool" value={tool} onChange={(e) => selectTool(e.target.value)}>
        <option value="all">All tools</option>{tools.map((item) => <option key={item.name} value={item.name}>{item.badgeLabel}</option>)}
      </select>
      <span className="filter-count">{filtered.length} PROJECTS</span>
    </div>
    {(format === "all" || format === "short_9_16") && <section id="shorts" aria-labelledby="shorts-heading" className="portfolio-subsection">
      <div className="section-head"><div><span className="eyebrow">Vertical edits / 9:16</span><h3 className="section-title" id="shorts-heading">Shorts that <em>stop the scroll.</em></h3></div><span className="mono muted">01 — 05 / SHORTS</span></div>
      {visibleShorts.length ? <div className="project-grid">{visibleShorts.map((project) => <ProjectTile key={project.id} project={project} />)}</div> : <div className="project-empty"><strong>No Shorts match this filter.</strong>Check the tool tags in Studio or choose another filter.</div>}
    </section>}
    {(format === "all" || format === "video_16_9") && <section id="videos" aria-labelledby="videos-heading" className="portfolio-subsection" style={{ marginTop: 76 }}>
      <div className="section-head"><div><span className="eyebrow">AMV / Long-form / 16:9</span><h3 className="section-title" id="videos-heading">Stories built <em>to be replayed.</em></h3></div><span className="mono muted">06 — 10 / VIDEOS</span></div>
      {visibleVideos.length ? <div className="project-grid">{visibleVideos.map((project) => <ProjectTile key={project.id} project={project} />)}</div> : <div className="project-empty"><strong>No videos match this filter.</strong>Check the tool tags in Studio or choose another filter.</div>}
    </section>}
    <p className="section-copy" style={{ marginTop: 24, fontSize: 10 }}>Tool tags are intentionally left unassigned until each edit&apos;s exact production workflow is confirmed in Studio.</p>
  </>;
}

function ProjectTile({ project }: { project: Project }) {
  const isShort = project.format === "short_9_16";
  const [modalOpen, setModalOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return <div className="project-card">
    <button ref={triggerRef} type="button" className="project-art-button" onClick={() => { track("project_play", { projectId: project.id, youtubeId: project.youtubeId }); track("project_modal_open", { projectId: project.id }); setModalOpen(true); }} aria-label={`Watch ${project.title}`} style={{ display: "block", width: "100%", padding: 0, border: 0, background: "transparent", cursor: "pointer" }}>
      <span className={`project-art ${isShort ? "project-art--short" : "project-art--wide"}`}>
        <img src={project.customThumbnailUrl ?? `https://i.ytimg.com/vi/${project.youtubeId}/hqdefault.jpg`} alt={`Thumbnail: ${project.title}`} loading="lazy" />
        <span className="project-format">{isShort ? "SHORT / 9:16" : "VIDEO / 16:9"}</span>
        <span className="project-play"><Play size={16} fill="currentColor" aria-hidden="true" /></span>
      </span>
    </button>
    <div className="project-info">
      <span className="project-title">{project.title}</span>
      <span className="project-sub"><span>{project.durationLabel ?? "YOUTUBE EDIT"}</span><span>{project.viewCountDisplay} VIEWS</span></span>
      <a href={`/work/${project.slug}`} className="project-detail-link" aria-label={`View production breakdown for ${project.title}`} style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--accent)", marginTop: 12, fontSize: 10, fontWeight: 700 }}>Case study <ArrowUpRight size={12} aria-hidden="true" /></a>
    </div>
    {modalOpen && <VideoModal project={project} onClose={() => setModalOpen(false)} returnFocusRef={triggerRef} />}
  </div>;
}


"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { authClient } from "@/lib/auth-client";
import { ArrowUpRight, Clapperboard, Film, Mail, Plus, Save, Send, Settings2, UploadCloud, Trash2 } from "lucide-react";

type Project = { id: string; title: string; slug: string; youtubeUrl: string; youtubeId: string; format: string; category: string; toolsUsed: string[]; viewCount: number; viewCountDisplay: string; durationLabel: string | null; customThumbnailUrl: string | null; roleDescription: string; editingBreakdown: string; isFeatured: boolean; isShowreel: boolean; sortOrder: number; isPublished: boolean };
type Inquiry = { id: string; inquiryNumber: string; clientName: string; clientEmail: string; contactHandle: string | null; projectType: string; budgetRange: string | null; turnaroundNeeds: string | null; referenceUrl: string | null; brief: string; status: string; createdAt: Date };
type Settings = { showreelYoutubeUrl: string | null; availabilityStatus: "available" | "limited" | "booked"; contactEmail: string | null; whatsappHandle: string | null; discordHandle: string | null; defaultTheme: string };

type ProjectClicks = { title: string; clicks: number };
type ToolClicks = { name: string; clicks: number };
export function AdminStudio({ adminName, projects, inquiries, eventTotal, activeVisitors, topProjectClicks = [], topToolClicks = [], settings }: { adminName: string; projects: Project[]; inquiries: Inquiry[]; eventTotal: number; activeVisitors: number | null; topProjectClicks?: ProjectClicks[]; topToolClicks?: ToolClicks[]; settings: Settings }) {
  const router = useRouter();
  const [notice, setNotice] = useState(""); const [busy, setBusy] = useState(false);
  const [site, setSite] = useState({ showreelYoutubeUrl: settings.showreelYoutubeUrl ?? "", availabilityStatus: settings.availabilityStatus, contactEmail: settings.contactEmail ?? "", whatsappHandle: settings.whatsappHandle ?? "", discordHandle: settings.discordHandle ?? "", defaultTheme: settings.defaultTheme });
  const [newProject, setNewProject] = useState({ title: "", slug: "", youtubeUrl: "", format: "short_9_16", category: "viral_short", viewCount: "0", durationLabel: "", toolsUsed: "", isFeatured: false, isShowreel: false });
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [editing, setEditing] = useState<Record<string, {
    title: string; slug: string; youtubeUrl: string; format: string; category: string; viewCount: string; durationLabel: string; customThumbnailUrl: string;
    toolsUsed: string; roleDescription: string; editingBreakdown: string; sortOrder: string; isFeatured: boolean; isPublished: boolean; isShowreel: boolean
  }>>(() => Object.fromEntries(projects.map((p) => [p.id, {
    title: p.title, slug: p.slug, youtubeUrl: p.youtubeUrl, format: p.format, category: p.category, viewCount: String(p.viewCount), durationLabel: p.durationLabel ?? "", customThumbnailUrl: p.customThumbnailUrl ?? "",
    toolsUsed: p.toolsUsed.join(", "), roleDescription: p.roleDescription, editingBreakdown: p.editingBreakdown, sortOrder: String(p.sortOrder),
    isFeatured: p.isFeatured, isPublished: p.isPublished, isShowreel: p.isShowreel
  }])));
  const openInquiries = useMemo(() => inquiries.filter((inquiry) => inquiry.status !== "archived"), [inquiries]);
  useEffect(() => {
    setEditing(Object.fromEntries(projects.map((p) => [p.id, {
      title: p.title, slug: p.slug, youtubeUrl: p.youtubeUrl, format: p.format, category: p.category,
      viewCount: String(p.viewCount), durationLabel: p.durationLabel ?? "", customThumbnailUrl: p.customThumbnailUrl ?? "",
      toolsUsed: p.toolsUsed.join(", "), roleDescription: p.roleDescription, editingBreakdown: p.editingBreakdown,
      sortOrder: String(p.sortOrder), isFeatured: p.isFeatured, isPublished: p.isPublished, isShowreel: p.isShowreel
    }])));
  }, [projects]);

  async function api(url: string, method: string, body: unknown) {
    const response = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json() as { error?: string };
    if (!response.ok) throw new Error(result.error ?? "The request failed.");
    return result;
  }
  async function signOut() {
    setBusy(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message ?? "Could not sign out.");
      router.replace("/admin/login"); router.refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not sign out."); }
    finally { setBusy(false); }
  }
  async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try { await api("/api/admin/settings", "PATCH", site); setNotice("Studio settings saved."); router.refresh(); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Could not save settings."); }
    finally { setBusy(false); }
  }
  function updateNewProject(key: keyof typeof newProject, value: string | boolean) {
    setNewProject((current) => ({ ...current, [key]: value, ...(key === "title" ? { slug: String(value).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") } : {}) }));
  }
  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      let customThumbnailUrl = "";
      if (thumbnail) {
        const ext = thumbnail.type === "image/png" ? "png" : thumbnail.type === "image/webp" ? "webp" : "jpg";
        const blob = await upload(`project-thumbnails/${crypto.randomUUID()}.${ext}`, thumbnail, { access: "public", handleUploadUrl: "/api/admin/upload" });
        customThumbnailUrl = blob.url;
      }
      await api("/api/admin/projects", "POST", {
        ...newProject, viewCount: Number(newProject.viewCount), toolsUsed: newProject.toolsUsed.split(",").map((item) => item.trim()).filter(Boolean),
        customThumbnailUrl, roleDescription: "Creator edit for Anime Arcade.", editingBreakdown: "Production notes have not been added yet.", isPublished: true, sortOrder: projects.length + 1
      });
      setNotice("Project added to the portfolio."); setNewProject({ title: "", slug: "", youtubeUrl: "", format: "short_9_16", category: "viral_short", viewCount: "0", durationLabel: "", toolsUsed: "", isFeatured: false, isShowreel: false }); setThumbnail(null); router.refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not add project."); }
    finally { setBusy(false); }
  }
  async function updateProject(id: string) {
    const item = editing[id]; if (!item) return; setBusy(true); setNotice("");
    try {
      await api(`/api/admin/projects/${id}`, "PATCH", {
        ...item, viewCount: Number(item.viewCount), sortOrder: Number(item.sortOrder),
        toolsUsed: item.toolsUsed.split(",").map((s) => s.trim()).filter(Boolean), durationLabel: item.durationLabel || "", customThumbnailUrl: item.customThumbnailUrl || ""
      });
      setNotice("Project updated."); router.refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update project."); }
    finally { setBusy(false); }
  }
  async function deleteProject(id: string, title: string) {
    if (!window.confirm(`Delete “${title}” from the portfolio? This cannot be undone.`)) return;
    setBusy(true); setNotice("");
    try { await api(`/api/admin/projects/${id}`, "DELETE", {}); setNotice("Project deleted."); router.refresh(); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Could not delete project."); }
    finally { setBusy(false); }
  }
  async function changeStatus(inquiryId: string, status: string) {
    try { await api("/api/admin/inquiries", "PATCH", { inquiryId, status }); setNotice("Inquiry status updated."); router.refresh(); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Could not update inquiry."); }
  }
  async function reply(inquiry: Inquiry) {
    const body = window.prompt(`Reply to ${inquiry.clientName} (${inquiry.clientEmail})`);
    if (!body?.trim()) return;
    setBusy(true);
    try { await api(`/api/admin/inquiries/${inquiry.id}/reply`, "POST", { body }); setNotice(`Reply sent to ${inquiry.clientEmail}.`); router.refresh(); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Could not send reply."); }
    finally { setBusy(false); }
  }
  return <>
    <div className="admin-header"><div><span className="eyebrow"><Clapperboard size={13} aria-hidden="true" /> Private studio / CMS</span><h1 className="section-title" style={{ fontSize: 42 }}>Control room.</h1><p className="section-copy">Welcome back, {adminName}. Manage your edits, availability and incoming briefs.</p></div><div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><a className="button-secondary" href="/" target="_blank" rel="noreferrer">View public site <ArrowUpRight size={14} aria-hidden="true" /></a><button className="button-secondary" type="button" onClick={signOut} disabled={busy}>Sign out</button></div></div>
    <div className="proof-grid" style={{ border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden", marginBottom: 22 }}>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 30 }}>{projects.length}</strong><span className="proof-label">Portfolio items</span></div>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 30 }}>{openInquiries.length}</strong><span className="proof-label">Active inquiries</span></div>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 30 }}>{activeVisitors === null ? "—" : activeVisitors}</strong><span className="proof-label">Live visitors (Redis)</span></div>
      <div className="proof-item"><strong className="proof-value" style={{ fontSize: 30 }}>{eventTotal}</strong><span className="proof-label">Analytics events stored</span></div>
    </div>
    <section className="admin-panel"><h2>Most-engaged work & tools</h2>
      <div className="admin-form">
        <div><strong className="eyebrow">Top project plays</strong>{topProjectClicks.length ? topProjectClicks.map((item, index) => <p key={`${item.title}-${index}`} className="section-copy">{index + 1}. {item.title} <span className="mono">· {item.clicks}</span></p>) : <p className="muted">No project plays recorded yet.</p>}</div>
        <div><strong className="eyebrow">Tool filter activity</strong>{topToolClicks.length ? topToolClicks.map((item, index) => <p key={`${item.name}-${index}`} className="section-copy">{index + 1}. {item.name} <span className="mono">· {item.clicks}</span></p>) : <p className="muted">No tool filter activity recorded yet.</p>}</div>
      </div>
    </section>
    {notice && <p className="form-status form-status--success" role="status">{notice}</p>}
    <section className="admin-panel"><h2><Settings2 size={17} style={{ verticalAlign: "middle", marginRight: 8 }} aria-hidden="true" />Site settings</h2><form onSubmit={saveSettings} className="admin-form">
      <Field label="Showreel YouTube URL" full><input id="showreel" value={site.showreelYoutubeUrl} onChange={(e) => setSite({ ...site, showreelYoutubeUrl: e.target.value })} placeholder="Leave empty to use the top viral edit" /></Field>
      <Field label="Availability"><select value={site.availabilityStatus} onChange={(e) => setSite({ ...site, availabilityStatus: e.target.value as Settings["availabilityStatus"] })}><option value="available">Available for projects</option><option value="limited">Limited availability</option><option value="booked">Currently booked</option></select></Field>
      <Field label="Default theme"><select value={site.defaultTheme} onChange={(e) => setSite({ ...site, defaultTheme: e.target.value })}><option value="arcade-obsidian">Arcade Obsidian</option><option value="editorial-light">Editorial Light</option><option value="high-contrast">High Contrast</option></select></Field>
      <Field label="Public contact email"><input type="email" value={site.contactEmail} onChange={(e) => setSite({ ...site, contactEmail: e.target.value })} placeholder="Add your real email" /></Field>
      <Field label="WhatsApp number (international format)"><input value={site.whatsappHandle} onChange={(e) => setSite({ ...site, whatsappHandle: e.target.value })} placeholder="e.g. 8801XXXXXXXXX" /></Field>
      <Field label="Discord handle"><input value={site.discordHandle} onChange={(e) => setSite({ ...site, discordHandle: e.target.value })} placeholder="Your Discord username" /></Field>
      <div className="field field--full"><button type="submit" className="button-primary" disabled={busy}>Save site settings <Save size={14} aria-hidden="true" /></button></div>
    </form></section>
    <section className="admin-panel"><h2><Plus size={17} style={{ verticalAlign: "middle", marginRight: 8 }} aria-hidden="true" />Add portfolio project</h2><form className="admin-form" onSubmit={createProject}>
      <Field label="Project title"><input value={newProject.title} onChange={(e) => updateNewProject("title", e.target.value)} required maxLength={180} /></Field>
      <Field label="URL slug"><input value={newProject.slug} onChange={(e) => updateNewProject("slug", e.target.value)} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></Field>
      <Field label="YouTube URL" full><input type="url" value={newProject.youtubeUrl} onChange={(e) => updateNewProject("youtubeUrl", e.target.value)} required placeholder="https://youtube.com/watch?v=..." /></Field>
      <Field label="Format"><select value={newProject.format} onChange={(e) => updateNewProject("format", e.target.value)}><option value="short_9_16">Shorts 9:16</option><option value="video_16_9">Video 16:9</option><option value="showreel">Showreel</option></select></Field>
      <Field label="Category"><select value={newProject.category} onChange={(e) => updateNewProject("category", e.target.value)}><option value="anime_amv">Anime AMV</option><option value="viral_short">Viral Short</option><option value="long_form">Long form</option><option value="commercial">Commercial</option><option value="motion_graphics">Motion graphics</option></select></Field>
      <Field label="Views"><input type="number" min="0" value={newProject.viewCount} onChange={(e) => updateNewProject("viewCount", e.target.value)} /></Field>
      <Field label="Duration label"><input value={newProject.durationLabel} onChange={(e) => updateNewProject("durationLabel", e.target.value)} placeholder="0:54" /></Field>
      <Field label="Confirmed tools used" full><input value={newProject.toolsUsed} onChange={(e) => updateNewProject("toolsUsed", e.target.value)} placeholder="CapCut, DaVinci Resolve (comma-separated)" /></Field>
      <Field label="Custom thumbnail (optional)" full><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)} /></Field>
      <div className="field field--full" style={{ display: "flex", flexWrap: "wrap", gap: 18 }}><label><input type="checkbox" checked={newProject.isFeatured} onChange={(e) => updateNewProject("isFeatured", e.target.checked)} /> Featured</label><label><input type="checkbox" checked={newProject.isShowreel} onChange={(e) => updateNewProject("isShowreel", e.target.checked)} /> Hero showreel</label></div>
      <div className="field field--full"><button className="button-primary" disabled={busy} type="submit">{busy ? "Saving…" : "Add project"} <UploadCloud size={14} aria-hidden="true" /></button></div>
    </form></section>
    <section className="admin-panel"><h2><Film size={17} style={{ verticalAlign: "middle", marginRight: 8 }} aria-hidden="true" />Manage portfolio ({projects.length})</h2>
      <div style={{ display: "grid", gap: 16 }}>{projects.map((project) => { const item = editing[project.id]; return <article key={project.id} style={{ border: "1px solid var(--border)", borderRadius: 13, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, marginBottom: 14 }}><div><strong style={{ fontFamily: "var(--font-display)" }}>{project.title}</strong><div className="mono muted" style={{ fontSize: 9, marginTop: 4 }}>{project.slug} · {project.viewCountDisplay} views · {project.format}</div></div><a href={`/work/${project.slug}`} target="_blank" rel="noreferrer" className="muted" aria-label={`Open case study for ${project.title}`}><ArrowUpRight size={16} /></a></div>
        {item && <div className="admin-form">
          <Field label="Project title"><input value={item.title} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, title: e.target.value } }))} /></Field>
          <Field label="URL slug"><input value={item.slug} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, slug: e.target.value } }))} /></Field>
          <Field label="YouTube URL" full><input type="url" value={item.youtubeUrl} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, youtubeUrl: e.target.value } }))} /></Field>
          <Field label="Format"><select value={item.format} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, format: e.target.value } }))}><option value="short_9_16">Shorts 9:16</option><option value="video_16_9">Video 16:9</option><option value="showreel">Showreel</option></select></Field>
          <Field label="Category"><select value={item.category} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, category: e.target.value } }))}><option value="anime_amv">Anime AMV</option><option value="viral_short">Viral Short</option><option value="long_form">Long form</option><option value="commercial">Commercial</option><option value="motion_graphics">Motion graphics</option></select></Field>
          <Field label="View count"><input type="number" min="0" value={item.viewCount} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, viewCount: e.target.value } }))} /></Field>
          <Field label="Duration label"><input value={item.durationLabel} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, durationLabel: e.target.value } }))} /></Field>
          <Field label="Custom thumbnail URL" full><input type="url" value={item.customThumbnailUrl} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, customThumbnailUrl: e.target.value } }))} placeholder="https://... (leave blank for YouTube thumbnail)" /></Field>
          <Field label="Tools used (confirmed only)" full><input value={item.toolsUsed} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, toolsUsed: e.target.value } }))} /></Field>
          <Field label="Role description" full><input value={item.roleDescription} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, roleDescription: e.target.value } }))} /></Field>
          <Field label="Editing breakdown" full><textarea value={item.editingBreakdown} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, editingBreakdown: e.target.value } }))} /></Field>
          <Field label="Sort order"><input type="number" value={item.sortOrder} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, sortOrder: e.target.value } }))} /></Field>
          <div className="field" style={{ justifyContent: "end", flexDirection: "row", alignItems: "center", gap: 14, flexWrap: "wrap" }}><label><input type="checkbox" checked={item.isPublished} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, isPublished: e.target.checked } }))} /> Published</label><label><input type="checkbox" checked={item.isFeatured} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, isFeatured: e.target.checked } }))} /> Featured</label><label><input type="checkbox" checked={item.isShowreel} onChange={(e) => setEditing((old) => ({ ...old, [project.id]: { ...item, isShowreel: e.target.checked } }))} /> Hero showreel</label></div>
          <div className="field field--full" style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 10 }}><button className="button-secondary" type="button" onClick={() => updateProject(project.id)} disabled={busy}>Save project changes <Save size={13} /></button><button className="button-secondary" type="button" onClick={() => deleteProject(project.id, project.title)} disabled={busy}>Delete project <Trash2 size={13} /></button></div>
        </div>}
      </article>; })}</div>
    </section>
    <section className="admin-panel"><h2><Mail size={17} style={{ verticalAlign: "middle", marginRight: 8 }} aria-hidden="true" />Client inquiries ({inquiries.length})</h2>
      {inquiries.length === 0 ? <p className="muted">No inquiries received yet.</p> : <div style={{ display: "grid", gap: 14 }}>{inquiries.map((inquiry) => <article key={inquiry.id} style={{ border: "1px solid var(--border)", borderRadius: 13, padding: 16 }}>
        <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}><div><span className="mono" style={{ color: "var(--accent)", fontSize: 10 }}>{inquiry.inquiryNumber}</span><h3 style={{ margin: "5px 0", font: "700 17px var(--font-display)" }}>{inquiry.clientName}</h3><a href={`mailto:${inquiry.clientEmail}`} className="muted" style={{ fontSize: 11 }}>{inquiry.clientEmail}</a></div><select aria-label={`Status for ${inquiry.inquiryNumber}`} value={inquiry.status} onChange={(e) => changeStatus(inquiry.id, e.target.value)} className="filter-select"><option value="new">New</option><option value="reviewed">Reviewed</option><option value="quoted">Quoted</option><option value="booked">Booked</option><option value="archived">Archived</option></select></div>
        <p style={{ fontSize: 11, color: "var(--ink-muted)", margin: "14px 0 7px" }}>{inquiry.projectType.replaceAll("_", " ")} · {inquiry.budgetRange ?? "Budget not set"} · {new Date(inquiry.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
        <p style={{ margin: 0, fontSize: 12, whiteSpace: "pre-wrap" }}>{inquiry.brief}</p>
        {inquiry.referenceUrl && <a href={inquiry.referenceUrl} target="_blank" rel="noreferrer" className="project-detail-link" style={{ display: "inline-flex", marginTop: 10, color: "var(--accent)", fontSize: 10 }}>Open reference <ArrowUpRight size={12} /></a>}
        <div style={{ display: "flex", gap: 12, marginTop: 15, flexWrap: "wrap" }}><button type="button" className="button-primary" onClick={() => reply(inquiry)} disabled={busy}>Reply by email <Send size={13} /></button><a className="button-secondary" href={`mailto:${inquiry.clientEmail}?subject=${encodeURIComponent(`Re: ${inquiry.inquiryNumber}`)}`}>Open mail client <ArrowUpRight size={13} /></a></div>
      </article>)}</div>}
    </section>
    <p className="footer-copy">Analytics events are persisted in Neon. Live visitor count is sourced from Upstash Redis; a dash means the Redis connection is not available.</p>
  </>;
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return <div className={`field ${full ? "field--full" : ""}`}><label>{label}{children}</label></div>;
}
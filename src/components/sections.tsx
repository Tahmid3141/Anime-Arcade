"use client";

import { ArrowDownRight, ArrowUpRight, AudioLines, Bot, Clapperboard, Film, Layers3, Palette, Scissors, Sparkles, Video, WandSparkles } from "lucide-react";
import { BookingForm } from "@/components/booking-form";

export function WorkflowSection() {
  const steps = [
    { number: "01", title: "Hook ideation", body: "Shape the first seconds around a clear idea, audience and reason to keep watching.", icon: Sparkles },
    { number: "02", title: "Rough cut", body: "Build the story, trim dead space and organize the visual rhythm.", icon: Scissors },
    { number: "03", title: "Pacing & SFX", body: "Layer beat-aware cuts, kinetic captions, sound design and impact details.", icon: AudioLines },
    { number: "04", title: "Color & finish", body: "Refine the look, balance the image and prepare the final platform delivery.", icon: Palette },
    { number: "05", title: "Final delivery", body: "Review exports, aspect ratios, titles and the handoff for publishing.", icon: Video }
  ];
  return <section className="section" id="workflow"><div className="container">
    <div className="section-head"><div><span className="eyebrow">Tools / AI-assisted workflow</span><h2 className="section-title">A faster workflow.<br /><em style={{ color: "var(--primary)", fontStyle: "normal" }}>A sharper final cut.</em></h2><p className="section-copy">Creative judgement first. Editing tools and AI-assisted prep help move each project from rough idea to finished delivery.</p></div><span className="mono muted">TOOLS / 05</span></div>
    <div className="workflow-grid">{steps.map((step) => { const Icon = step.icon; return <article className="workflow-card" key={step.number}><span className="workflow-number">{step.number} / PROCESS</span><span className="workflow-icon"><Icon size={19} aria-hidden="true" /></span><h3>{step.title}</h3><p>{step.body}</p></article>; })}</div>
    <div className="workflow-rail"><b>IDEA</b><i /><span>EDIT</span><i /><span>POLISH</span><i /><span>DELIVER</span></div>
    <div className="tool-cloud" aria-label="Editing and AI workflow tools">
      <span className="tool-chip"><Clapperboard size={13} aria-hidden="true" /> CapCut</span>
      <span className="tool-chip"><Film size={13} aria-hidden="true" /> DaVinci Resolve</span>
      <span className="tool-chip"><Layers3 size={13} aria-hidden="true" /> Adobe Premiere Pro</span>
      <span className="tool-chip"><Bot size={13} aria-hidden="true" /> ChatGPT</span>
      <span className="tool-chip"><WandSparkles size={13} aria-hidden="true" /> Claude</span>
      <span className="tool-chip"><Sparkles size={13} aria-hidden="true" /> After Effects / Motion Graphics</span>
      <span className="tool-chip"><AudioLines size={13} aria-hidden="true" /> Sound Design & SFX</span>
      <span className="tool-chip"><Video size={13} aria-hidden="true" /> AI Upscaling & Audio Cleanup</span>
    </div>
  </div></section>;
}

const services = [
  { type: "shorts_pack", title: "Viral Shorts / Reels Pack", description: "High-retention vertical edits with strong openings, tight pacing, captions and platform-ready exports.", delivery: "Typical scope: a small batch of vertical edits", turnaround: "Quoted after brief", icon: Scissors },
  { type: "long_form_youtube", title: "Long-Form YouTube / Event", description: "Story-led edits for creator videos, event recaps, debates and longer-form content.", delivery: "Typical scope: one structured long-form cut", turnaround: "Quoted after brief", icon: Film },
  { type: "amv_edit", title: "High-Impact AMV / Trailer", description: "Anime-focused edits built around music, motion, transitions, atmosphere and visual payoff.", delivery: "Typical scope: one cinematic edit", turnaround: "Quoted after brief", icon: Clapperboard, featured: true },
  { type: "retainer", title: "Monthly Creator Retainer", description: "A recurring editing partnership for channels that need a consistent release rhythm.", delivery: "Scope and volume agreed monthly", turnaround: "Custom schedule", icon: Layers3 }
];
export function ServicesSection() {
  return <section className="section section--compact" id="services"><div className="container">
    <div className="section-head"><div><span className="eyebrow">Ways to work together</span><h2 className="section-title">Your next edit<br />starts <em style={{ color: "var(--primary)", fontStyle: "normal" }}>here.</em></h2></div><p className="section-copy">Every project starts with a brief. Final scope, delivery timing and pricing are confirmed before work begins.</p></div>
    <div className="services-grid">{services.map((service) => { const Icon = service.icon; return <article className={`service-card ${service.featured ? "service-card--featured" : ""}`} key={service.type}><span className="service-icon"><Icon size={20} aria-hidden="true" /></span><h3>{service.title}</h3><p>{service.description}</p><div className="service-turnaround"><strong>{service.turnaround}</strong>{service.delivery}</div><button type="button" className="service-link" onClick={() => { window.dispatchEvent(new CustomEvent("aa:service", { detail: service.type })); document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" }); }}>Select & inquire <ArrowUpRight size={14} aria-hidden="true" /></button></article>; })}</div>
  </div></section>;
}

export function ContactSection({ contactEmail, whatsappHandle, discordHandle }: { contactEmail: string | null; whatsappHandle: string | null; discordHandle: string | null }) {
  return <section className="section" id="contact"><div className="container"><div className="contact-panel">
    <div className="contact-copy"><span className="eyebrow">Bookings / worldwide remote</span><h2>Let&apos;s make<br /><em style={{ color: "var(--primary)", fontStyle: "normal" }}>something land.</em></h2><p>Share what you have in mind. A rough idea, a reference link or a fully formed brief are all good starting points.</p>
      <div className="contact-facts"><div className="contact-fact"><span className="service-icon"><Video size={16} aria-hidden="true" /></span><span>Remote editing · worldwide clients</span></div><div className="contact-fact"><span className="service-icon"><ArrowDownRight size={16} aria-hidden="true" /></span><span>Dhaka, Bangladesh · GMT+6</span></div>{contactEmail && <a className="contact-fact" href={`mailto:${contactEmail}`}><span className="service-icon"><ArrowUpRight size={16} aria-hidden="true" /></span><span>{contactEmail}</span></a>}{whatsappHandle && <a className="contact-fact" href={`https://wa.me/${whatsappHandle.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><span className="service-icon"><ArrowUpRight size={16} aria-hidden="true" /></span><span>WhatsApp</span></a>}{discordHandle && <div className="contact-fact"><span className="service-icon"><ArrowUpRight size={16} aria-hidden="true" /></span><span>Discord: {discordHandle}</span></div>}</div>
      {!contactEmail && !whatsappHandle && !discordHandle && <p className="muted" style={{ marginTop: 18, fontSize: 10 }}>Direct contact details will appear here once configured in Studio. The inquiry form is open.</p>}
    </div>
    <div><BookingForm /></div>
  </div></div></section>;
}
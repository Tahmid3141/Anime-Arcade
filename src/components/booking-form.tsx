"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { getVisitorId, track } from "@/lib/tracker";

const projectTypes = [
  ["shorts_pack", "Shorts / Reels Pack"], ["long_form_youtube", "Long-Form YouTube / Event Edit"],
  ["amv_edit", "AMV / Trailer"], ["commercial_reel", "Commercial Reel"], ["retainer", "Monthly Creator Retainer"]
] as const;
type Fields = { clientName: string; clientEmail: string; contactHandle: string; projectType: string; budgetRange: string; turnaroundNeeds: string; referenceUrl: string; brief: string };
const empty: Fields = { clientName: "", clientEmail: "", contactHandle: "", projectType: "shorts_pack", budgetRange: "", turnaroundNeeds: "", referenceUrl: "", brief: "" };

export function BookingForm() {
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [visitorId, setVisitorId] = useState("");
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    setVisitorId(getVisitorId());
    const onService = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      if (projectTypes.some(([key]) => key === value)) setFields((current) => ({ ...current, projectType: value }));
    };
    window.addEventListener("aa:service", onService);
    return () => window.removeEventListener("aa:service", onService);
  }, []);
  function validate(name: keyof Fields, value: string) {
    let message = "";
    if (name === "clientName" && value.trim().length < 2) message = "Please enter your name.";
    if (name === "clientEmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Enter a valid email address.";
    if (name === "brief" && value.trim().length < 20) message = "Add at least 20 characters so I can understand the project.";
    if (name === "referenceUrl" && value && !/^https?:\/\//i.test(value)) message = "Use a full link beginning with https://.";
    setErrors((current) => ({ ...current, [name]: message }));
    return !message;
  }
  function update(name: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    if (errors[name]) validate(name, value);
    setStatus(null);
  }
  function focusForm() {
    if (!started.current) { started.current = true; track("inquiry_started"); }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keys = ["clientName", "clientEmail", "brief", "referenceUrl"] as const;
    const valid = keys.map((key) => validate(key, fields[key])).every(Boolean);
    if (!valid || !visitorId) return;
    setBusy(true); setStatus(null);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...fields, visitorId, utmSource: new URLSearchParams(window.location.search).get("utm_source") ?? "" })
      });
      const result = await response.json() as { inquiryNumber?: string; emailSent?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error ?? "The inquiry could not be sent. Please try again.");
      setStatus({ kind: "success", message: result.emailSent === false ? `Inquiry ${result.inquiryNumber ?? "received"} is saved. The automated email could not be sent, but your brief has reached the studio.` : `Inquiry ${result.inquiryNumber ?? "received"}. A confirmation has been sent to your email.` });
      track("inquiry_submitted", { projectType: fields.projectType });
      setFields(empty); setErrors({}); started.current = false; setVisitorId(getVisitorId());
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong. Your entries are still here—please try again." });
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit} onFocus={focusForm} noValidate>
    <div className="form-grid">
      <Field label="Your name" required error={errors.clientName}><input id="clientName" name="clientName" autoComplete="name" value={fields.clientName} onChange={(e) => update("clientName", e.target.value)} onBlur={(e) => validate("clientName", e.target.value)} placeholder="Name or creator handle" aria-invalid={Boolean(errors.clientName)} required /></Field>
      <Field label="Email address" required error={errors.clientEmail}><input id="clientEmail" name="clientEmail" type="email" autoComplete="email" value={fields.clientEmail} onChange={(e) => update("clientEmail", e.target.value)} onBlur={(e) => validate("clientEmail", e.target.value)} placeholder="you@example.com" aria-invalid={Boolean(errors.clientEmail)} required /></Field>
      <Field label="WhatsApp / Discord / YouTube" hint="Optional"><input id="contactHandle" name="contactHandle" value={fields.contactHandle} onChange={(e) => update("contactHandle", e.target.value)} placeholder="How should I reach you?" /></Field>
      <Field label="Project type" required><select id="projectType" name="projectType" value={fields.projectType} onChange={(e) => update("projectType", e.target.value)}>{projectTypes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></Field>
      <Field label="Budget range" hint="Optional"><input id="budgetRange" name="budgetRange" value={fields.budgetRange} onChange={(e) => update("budgetRange", e.target.value)} placeholder="Your range or discuss first" /></Field>
      <Field label="Preferred turnaround" hint="Optional"><select id="turnaroundNeeds" name="turnaroundNeeds" value={fields.turnaroundNeeds} onChange={(e) => update("turnaroundNeeds", e.target.value)}><option value="">Flexible / discuss</option><option>Urgent — 48 hours</option><option>Within 1 week</option><option>Within 2 weeks</option><option>Flexible timeline</option></select></Field>
      <Field label="Reference video / channel link" hint="Optional" full error={errors.referenceUrl}><input id="referenceUrl" name="referenceUrl" type="url" value={fields.referenceUrl} onChange={(e) => update("referenceUrl", e.target.value)} onBlur={(e) => validate("referenceUrl", e.target.value)} placeholder="https://youtube.com/..." aria-invalid={Boolean(errors.referenceUrl)} /></Field>
      <Field label="Tell me about the project" required hint="At least 20 characters" full error={errors.brief}><textarea id="brief" name="brief" value={fields.brief} onChange={(e) => update("brief", e.target.value)} onBlur={(e) => validate("brief", e.target.value)} placeholder="What are you making? Share the platform, style, length, references, deliverables and anything important." aria-invalid={Boolean(errors.brief)} required /></Field>
    </div>
    <div className="form-bottom"><span className="form-note">No commitment. I&apos;ll review the brief and reply with next steps.</span><button className="button-primary" type="submit" disabled={busy || !visitorId}>{busy ? "Sending…" : "Send project inquiry"} <Send size={14} aria-hidden="true" /></button></div>
    {status && <div className={`form-status form-status--${status.kind}`} role="status" aria-live="polite">{status.kind === "success" && <CheckCircle2 size={15} style={{ verticalAlign: "middle", marginRight: 7 }} aria-hidden="true" />}{status.message}</div>}
  </form>;
}

function Field({ label, required, hint, error, full, children }: { label: string; required?: boolean; hint?: string; error?: string; full?: boolean; children: React.ReactNode }) {
  return <div className={`field ${full ? "field--full" : ""}`}><label>{label} {required && <span aria-hidden="true">*</span>} {hint && <span>· {hint}</span>}{children}</label>{error && <span className="field-error" role="alert">{error}</span>}</div>;
}
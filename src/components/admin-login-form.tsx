"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const result = await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) { setError(result.error.message ?? "Unable to sign in."); return; }
    router.replace("/admin"); router.refresh();
  }
  return <section className="admin-login"><div className="brand" style={{ marginBottom: 28 }}><span className="brand-mark"><LockKeyhole size={18} aria-hidden="true" /></span><span className="brand-name">ANIME ARCADE 2.0<small>PRIVATE STUDIO CMS</small></span></div><h1>Welcome back.</h1><p>Sign in to manage your portfolio, bookings and studio settings.</p><form onSubmit={submit} className="admin-form" style={{ gridTemplateColumns: "1fr" }}><div className="field"><label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div><div className="field"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div><button className="button-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in to Studio"} <ArrowRight size={15} aria-hidden="true" /></button>{error && <p className="field-error" role="alert">{error}</p>}</form></section>;
}
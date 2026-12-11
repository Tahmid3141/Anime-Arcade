import Link from "next/link";
import { ArrowUpRight, Clapperboard } from "lucide-react";

export function SiteFooter({ channelUrl, contactEmail, whatsappHandle, discordHandle }: {
  channelUrl: string; contactEmail?: string | null; whatsappHandle?: string | null; discordHandle?: string | null;
}) {
  return <footer className="site-footer"><div className="container footer-inner">
    <div><div className="brand"><span className="brand-mark"><Clapperboard size={16} aria-hidden="true" /></span><span className="brand-name">ANIME ARCADE 2.0<small>@ANIMEARCADE-NDC</small></span></div><p className="footer-copy" style={{ marginTop: 14 }}>I edit whatever I find interesting.<br />Dhaka, Bangladesh · GMT+6</p></div>
    <div className="footer-links">
      <a href={channelUrl} target="_blank" rel="noreferrer">YouTube <ArrowUpRight size={11} aria-hidden="true" /></a>
      <a href="/#contact">Book an edit</a>
      {contactEmail && <a href={`mailto:${contactEmail}`}>Email</a>}
      {whatsappHandle && <a href={`https://wa.me/${whatsappHandle.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={11} aria-hidden="true" /></a>}
      {discordHandle && <span>Discord: {discordHandle}</span>}
      <Link href="/privacy">Privacy</Link><Link href="/admin/login">Studio login</Link>
    </div>
    <span className="footer-copy">© {new Date().getFullYear()} ANIME ARCADE 2.0</span>
  </div></footer>;
}

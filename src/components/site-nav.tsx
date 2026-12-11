"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Clapperboard, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = { availability: "available" | "limited" | "booked"; defaultTheme?: "arcade-obsidian" | "editorial-light" | "high-contrast" };
const links = [["Showreel", "#showreel"], ["Shorts", "#shorts"], ["Videos", "#videos"], ["Workflow", "#workflow"], ["Services", "#services"]];
const availabilityLabels = { available: "Available for projects", limited: "Limited availability", booked: "Currently booked" };

export function SiteNav({ availability, defaultTheme = "arcade-obsidian" }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const sectionHref = (href: string) => pathname === "/" ? href : `/${href}`;
  return (
    <header className="site-nav">
      <div className="container nav-inner">
        <Link className="brand" href="/" aria-label="Anime Arcade 2.0 home" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Clapperboard size={18} aria-hidden="true" /></span>
          <span className="brand-name">ANIME ARCADE 2.0<small>EDITOR / CREATOR</small></span>
        </Link>
        <nav id="primary-nav" className="nav-links" data-open={open} aria-label="Primary navigation">
          {links.map(([label, href]) => <a href={sectionHref(href)} key={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a href={sectionHref("#contact")} onClick={() => setOpen(false)}>Book an Edit</a>
        </nav>
        <div className="nav-actions">
          <span className="availability" data-status={availability}><i aria-hidden="true" />{availabilityLabels[availability]}</span>
          <ThemeToggle defaultTheme={defaultTheme} />
          <a className="nav-cta" href={sectionHref("#contact")}>Hire Me <ArrowUpRight size={14} aria-hidden="true" /></a>
          <button className="icon-button mobile-toggle" type="button" onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="primary-nav"><span aria-hidden="true">{open ? <X size={19} /> : <Menu size={19} />}</span></button>
        </div>
      </div>
    </header>
  );
}
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Anime Arcade 2.0 — Video Editor & AI-Assisted Creator", template: "%s — Anime Arcade 2.0" },
  description: "I Edit Whatever I Find Interesting — High-Retention Anime Edits, Viral Shorts & Long-Form Storytelling.",
  applicationName: "Anime Arcade 2.0",
  openGraph: { title: "Anime Arcade 2.0", description: "High-retention anime edits, viral Shorts and long-form storytelling.", type: "website" },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0B0C10" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="arcade-obsidian" className={`${syne.variable} ${jakarta.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
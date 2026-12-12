"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { isCurrentSection, siteSections } from "@/lib/site-sections";
import { socialLinks } from "@/lib/social-links";
import { CursorTail, NeuralBackground } from "./site-effects";
import { SocialIcon } from "./social-icon";

// Shown in the footer in this order; the link to the current page is skipped and the next one takes its place.
const footerLinks = [
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/events", label: "Explore events" },
  { href: "/team", label: "Meet the team" },
  { href: "/projects", label: "Projects" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return <>
    <NeuralBackground />
    <CursorTail />
    <div className="site-stage">
      <header className="main-header">
        <a className="wordmark" href="/" aria-label="ECE Society home" onClick={() => setOpen(false)}>
          <img src="/ece-logo.png" alt="" />
          <span><strong>ECE Society</strong><small>NIT Warangal</small></span>
        </a>
        <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          {/* Plain links on purpose: next/link client navigation fails in production builds with
              vinext 1.0.0-beta.5 (clicks do nothing). Switch to Link after upgrading vinext. */}
          {siteSections.map(section => (
            <a
              key={section.id}
              href={section.href}
              aria-current={isCurrentSection(pathname, section.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {section.label}
            </a>
          ))}
        </nav>
        <a className="nav-cta" href="/events">Explore events <ArrowUpRight size={16} /></a>
        <button className="nav-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </header>
      {children}
      <footer className="footer-wordmark">
        <span className="footer-wordmark-name" aria-hidden="true">ECE Society</span>
        <div className="footer-wordmark-row">
          <p className="footer-wordmark-line">Built with <span aria-hidden="true">&hearts;</span> by students at NIT Warangal</p>
          <nav className="footer-social" aria-label="ECE Society on social media">{socialLinks.map(link => <a key={link.id} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label} (opens in a new tab)`} title={link.label}><SocialIcon id={link.id} /></a>)}</nav>
          <nav className="footer-links" aria-label="Footer navigation">
            {footerLinks.filter(link => !isCurrentSection(pathname, link.href)).slice(0, 2).map((link, index, shown) => (
              <a key={link.href} href={link.href}>{link.label}{index === shown.length - 1 && <ArrowUpRight size={14} />}</a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  </>;
}

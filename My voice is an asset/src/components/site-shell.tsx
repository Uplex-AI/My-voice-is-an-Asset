"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Mic2, X } from "lucide-react";
import { BRAND, NAV_ITEMS, PHONE_DISPLAY, YOUTUBE_CHANNEL } from "@/lib/constants";
import { ConnectProvider, NavConnectButton } from "@/components/connect-modal";
import { WhatsAppPopup } from "@/components/whatsapp-popup";

export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link className={`brand-mark${light ? " brand-mark-light" : ""}`} href="/" aria-label={`${BRAND} home`}>
      <span className="brand-symbol"><img src="/brand-mark.svg" alt="" /></span>
      <span className="brand-wordmark"><strong>MY VOICE</strong><strong>IS AN ASSET TV</strong></span>
    </Link>
  );
}

export function SiteHeader({ channelUrl = YOUTUBE_CHANNEL }: { channelUrl?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("nav-open", menuOpen);
    return () => document.body.classList.remove("nav-open");
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <BrandMark />
        <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="site-main-navigation" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="site-main-navigation" className={`main-nav${menuOpen ? " main-nav-open" : ""}`} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => <Link key={item.href} href={item.href} prefetch onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
          <span onClick={() => setMenuOpen(false)}><NavConnectButton /></span>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ channelUrl = YOUTUBE_CHANNEL }: { channelUrl?: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-main wrap">
        <div className="footer-brand">
          <BrandMark light />
          <p className="footer-tagline">Speak · Inspire · Impact</p>
        </div>
        <div className="footer-links">
          <div><span className="footer-label">Explore</span><Link href="/about">About</Link><Link href="/episodes">Episodes</Link><Link href="/guests">Our Guests</Link></div>
          <div><span className="footer-label">Connect</span><Link href="/team">The Team</Link><Link href="/recognition">Recognition</Link><Link href="/connect">Contact</Link></div>
        </div>
        <a className="footer-channel" href={channelUrl} target="_blank" rel="noreferrer"><span className="footer-label">Follow the conversations</span><span>YouTube channel <ArrowUpRight size={16} /></span></a>
      </div>
      <div className="footer-bottom wrap"><span>© {new Date().getFullYear()} My Voice Is an Asset TV</span><span>Stories with purpose.</span><Link href="/admin">Admin access</Link></div>
    </footer>
  );
}

export function SiteLayout({ children, channelUrl = YOUTUBE_CHANNEL, phone = PHONE_DISPLAY }: { children: React.ReactNode; channelUrl?: string; phone?: string }) {
  return (
    <ConnectProvider>
      <SiteHeader channelUrl={channelUrl} />
      {children}
      <SiteFooter channelUrl={channelUrl} />
      <WhatsAppPopup phone={phone} />
    </ConnectProvider>
  );
}

export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return <div className={className} data-sc-in style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return <div className="section-eyebrow"><span className="eyebrow-dot" />{children}</div>;
}

export function StudioIcon({ size = 18 }: { size?: number }) {
  return <Mic2 size={size} strokeWidth={1.8} />;
}

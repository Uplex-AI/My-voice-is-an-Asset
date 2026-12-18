import { Metadata } from "next";
import { ArrowRight, Award } from "lucide-react";
import Link from "next/link";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { getPublicSite } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Recognition & Impact", description: "Verified recognition and milestones from My Voice Is an Asset TV.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "Recognition & Impact | My Voice Is an Asset TV", description: "Verified recognition and milestones from My Voice Is an Asset TV." }, twitter: { card: "summary_large_image", title: "Recognition & Impact | My Voice Is an Asset TV", description: "Verified recognition and milestones from My Voice Is an Asset TV." } };

export default async function RecognitionPage() {
  const { recognition: entries, settings } = await getPublicSite();
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>RECOGNITION & IMPACT</SectionEyebrow><h1>Growing with purpose.</h1><p>We believe impact is built one conversation at a time. Verified milestones and recognition will be shared here as the platform grows.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap" data-sc-in>{entries.length ? <div className="people-grid">{entries.map((entry) => <article className="person-card" key={entry.id}><div className="person-avatar"><Award size={25} /></div><span className="section-eyebrow">{entry.year || "MILESTONE"}</span><h3>{entry.title}</h3><p>{entry.description}</p></article>)}</div> : <div className="empty-page"><div className="empty-mark"><Award size={24} /></div><h2>Recognition will appear here.</h2><p>We’ll share verified awards, milestones, media appearances, and achievements here when they’re ready. We won’t fill this space with unconfirmed claims.</p><Link className="text-link" href="/about">Learn about the platform <ArrowRight size={16} /></Link></div>}</div></section>
  </main></SiteLayout>;
}

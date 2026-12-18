import { Metadata } from "next";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { getPublicSite } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Our Guests", description: "Meet the voices and guests who have shared their stories on My Voice Is an Asset TV.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "Our Guests | My Voice Is an Asset TV", description: "Meet the voices and guests who have shared their stories on My Voice Is an Asset TV." }, twitter: { card: "summary_large_image", title: "Our Guests | My Voice Is an Asset TV", description: "Meet the voices and guests who have shared their stories on My Voice Is an Asset TV." } };

export default async function GuestsPage() {
  const { guests, settings } = await getPublicSite();
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>OUR GUESTS</SectionEyebrow><h1>Voices that move us.</h1><p>Every conversation brings a new perspective. These are some of the guests who have appeared on My Voice Is an Asset TV.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap"><div className="people-grid" data-sc-in data-sc-stagger="70">{guests.map((guest) => <article className="person-card" key={guest.id}><div className="person-avatar">{guest.name.split(/\s+/).map((part) => part[0]).slice(0,2).join("")}</div><h3>{guest.name}</h3>{guest.role && <p className="person-role">{guest.role}</p>}{guest.bio && <p>{guest.bio}</p>}</article>)}</div>{guests.length === 0 && <div className="empty-page"><h2>Guest profiles will appear here.</h2><p>Confirmed guest details will be shared as they become available.</p></div>}</div></section>
  </main></SiteLayout>;
}

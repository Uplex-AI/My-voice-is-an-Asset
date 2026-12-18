import { Metadata } from "next";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { getPublicSite } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "The Team", description: "Meet the people behind My Voice Is an Asset TV.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "The Team | My Voice Is an Asset TV", description: "Meet the people behind My Voice Is an Asset TV." }, twitter: { card: "summary_large_image", title: "The Team | My Voice Is an Asset TV", description: "Meet the people behind My Voice Is an Asset TV." } };

export default async function TeamPage() {
  const { team, settings } = await getPublicSite();
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>THE PEOPLE BEHIND THE PLATFORM</SectionEyebrow><h1>Small team. Big belief.</h1><p>We’re building a platform where young people can speak freely and share what matters. Meet the people helping make room for more voices.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap"><div className="people-grid" data-sc-in data-sc-stagger="70">{team.map((person) => <article className="person-card" key={person.id}><div className="person-avatar">{person.name ? person.name.split(/\s+/).map((part) => part[0]).slice(0,2).join("") : "••"}</div>{person.name ? <><span className="section-eyebrow">THE TEAM</span><h3>{person.name}</h3><p className="person-role">{person.role}</p><p>{person.bio}</p></> : <><span className="section-eyebrow">PROFILE TO BE ADDED</span><h3>Team member</h3><p className="person-role">Name and role coming soon</p><p>This profile is ready for the team member’s name, role, photo, and short introduction.</p></>}</article>)}</div><p className="team-note">The other two team profiles are intentionally left open until names, roles, and approved photos are provided.</p></div></section>
  </main></SiteLayout>;
}

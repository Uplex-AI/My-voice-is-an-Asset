import { Metadata } from "next";
import Image from "next/image";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { FOUNDER_PHOTO, FOUNDER_PHOTO_ALT, FOUNDER_PROFILE_ID } from "@/lib/constants";
import { getPublicSite } from "@/lib/database";
import type { Profile } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "The Team", description: "Meet the people behind My Voice Is an Asset TV.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "The Team | My Voice Is an Asset TV", description: "Meet the people behind My Voice Is an Asset TV." }, twitter: { card: "summary_large_image", title: "The Team | My Voice Is an Asset TV", description: "Meet the people behind My Voice Is an Asset TV." } };

function profilePhoto(person: Profile): string {
  if (person.photoUrl) return person.photoUrl;
  if (person.id === FOUNDER_PROFILE_ID) return FOUNDER_PHOTO;
  return "";
}

function ProfileAvatar({ person }: { person: Profile }) {
  const photo = profilePhoto(person);
  const initials = person.name ? person.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("") : "••";
  if (!photo) return <div className="person-avatar">{initials}</div>;
  return (
    <div className="person-avatar person-avatar-photo">
      <Image src={photo} alt={person.id === FOUNDER_PROFILE_ID ? FOUNDER_PHOTO_ALT : person.name} fill sizes="112px" />
    </div>
  );
}

export default async function TeamPage() {
  const { team, settings } = await getPublicSite();
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>THE PEOPLE BEHIND THE PLATFORM</SectionEyebrow><h1>Small team. Big belief.</h1><p>We’re building a platform where young people can speak freely and share what matters. Meet the people helping make room for more voices.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap"><div className="people-grid" data-sc-in data-sc-stagger="70">{team.map((person) => <article className="person-card" key={person.id}><ProfileAvatar person={person} />{person.name ? <><span className="section-eyebrow">THE TEAM</span><h3>{person.name}</h3><p className="person-role">{person.role}</p><p>{person.bio}</p></> : <><span className="section-eyebrow">PROFILE TO BE ADDED</span><h3>Team member</h3><p className="person-role">Name and role coming soon</p><p>This profile is ready for the team member’s name, role, photo, and short introduction.</p></>}</article>)}</div><p className="team-note">The other two team profiles are intentionally left open until names, roles, and approved photos are provided.</p></div></section>
  </main></SiteLayout>;
}

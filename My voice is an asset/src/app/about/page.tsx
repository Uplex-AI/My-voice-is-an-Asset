import { ArrowRight, AudioLines, Mic2, Sparkles, UsersRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { FOUNDER_PHOTO, FOUNDER_PHOTO_ALT } from "@/lib/constants";
import { getPublicSite } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata = { title: "About", description: "Learn why My Voice Is an Asset TV creates space for young people to share stories, ideas, and perspectives.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "About | My Voice Is an Asset TV", description: "Learn why My Voice Is an Asset TV creates space for young people to share stories, ideas, and perspectives." }, twitter: { card: "summary_large_image", title: "About | My Voice Is an Asset TV", description: "Learn why My Voice Is an Asset TV creates space for young people to share stories, ideas, and perspectives." } };

const principles = [
  { n: "01", title: "A media platform", copy: "Conversations, interviews, stories, and video content that bring ideas into the open.", icon: Mic2 },
  { n: "02", title: "Youth empowerment", copy: "Encouraging young people to recognise the value and potential of their voices.", icon: Sparkles },
  { n: "03", title: "Room for expression", copy: "A place for emerging artists, advocates, founders, and passionate people to be heard.", icon: AudioLines },
  { n: "04", title: "A growing community", copy: "Building connections and opportunities around stories that can make a difference.", icon: UsersRound },
];

export default async function AboutPage() {
  const { settings } = await getPublicSite();
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>ABOUT THE PLATFORM</SectionEyebrow><h1>Every voice holds possibility.</h1><p>My Voice Is an Asset TV is a youth-focused podcast, media, and empowerment platform built around one belief: the way we use our voices can open doors and create impact.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap" data-sc-in data-sc-stagger="80">
      <div className="content-two-col"><div><SectionEyebrow>OUR WHY</SectionEyebrow><h2 className="section-title">A voice can change what comes next.</h2><p>We create space for young people and emerging voices to share their stories, ideas, talents, experiences, and perspectives—and to be heard.</p><p>A person's voice is an asset. It can create opportunity, share knowledge, build influence, and contribute to positive change. This platform exists to help people use that asset with purpose.</p><Link className="text-link" href="/connect">Bring your voice to the conversation <ArrowRight size={16} /></Link></div><div className="story-panel"><span className="section-eyebrow">OUR BELIEF</span><h2>Your voice is an asset.</h2><p>More than speaking, it is what can happen when people are given the chance to be heard: new ideas, new opportunities, and a stronger sense of what is possible.</p></div></div>
      <div style={{ marginTop: 82 }}><SectionEyebrow>WHAT WE MAKE ROOM FOR</SectionEyebrow><div className="principles-grid">{principles.map(({ n, title, copy, icon: Icon }) => <article className="principle-card" key={n}><span>{n} / <Icon size={15} style={{ verticalAlign: "middle" }} /></span><h3>{title}</h3><p>{copy}</p></article>)}</div></div>
      <div className="content-two-col" style={{ marginTop: 78 }}><div className="story-panel founder-story-panel"><div className="founder-story-photo"><Image src={FOUNDER_PHOTO} alt={FOUNDER_PHOTO_ALT} fill sizes="(max-width: 820px) 100vw, 280px" /></div><span className="section-eyebrow">FOUNDER & HOST</span><h2>Paul Chilufya Mwape</h2><p>From Mumbwa, Zambia. A third-year Law student at the National Institute of Public Administration (NIPA), passionate about content and helping people.</p></div><div><SectionEyebrow>THE PLATFORM</SectionEyebrow><h2 className="section-title">Built to amplify the next generation.</h2><p>Through thoughtful conversations and an open platform, My Voice Is an Asset TV invites young people to speak freely, share what matters, and take their stories to the world.</p><Link className="text-link" href="/episodes">Explore episodes <ArrowRight size={16} /></Link></div></div>
    </div></section>
  </main></SiteLayout>;
}

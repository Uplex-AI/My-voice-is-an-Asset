import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, AudioLines, Compass, Headphones, Lightbulb, Mic2, UsersRound } from "lucide-react";
import { SiteLayout, Reveal, SectionEyebrow } from "@/components/site-shell";
import { ConnectButton } from "@/components/connect-modal";
import { ContactForm, EpisodeCard, EpisodeEmptyState, WhatsAppCard } from "@/components/public-blocks";
import { ReachCounter } from "@/components/reach-counter";
import { getPublicSite, isDatabaseReachable } from "@/lib/database";
import { FOUNDER_PHOTO, FOUNDER_PHOTO_ALT } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Where Voices Find Purpose | My Voice Is an Asset TV",
  description: "A platform amplifying the voices, stories and ideas of young people who are ready to make a difference.",
  openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "Where Voices Find Purpose | My Voice Is an Asset TV", description: "A platform amplifying the voices, stories and ideas of young people who are ready to make a difference." },
  twitter: { card: "summary_large_image", title: "Where Voices Find Purpose | My Voice Is an Asset TV", description: "A platform amplifying the voices, stories and ideas of young people who are ready to make a difference." },
};

const values = [
  { title: "Listen", copy: "Powerful conversations and ideas.", icon: Headphones },
  { title: "Discover", copy: "Meet inspiring people with bold ideas.", icon: Lightbulb },
  { title: "Connect", copy: "Share your story and join the movement.", icon: UsersRound },
  { title: "Grow", copy: "Turn your voice into opportunity.", icon: Compass },
];
const audiences = ["Artists & Creatives", "Advocates", "Entrepreneurs", "Influencers", "Community Leaders", "Young People"];
const approvedHeadline = "Where Voices Find Purpose and Stories Create Impact.";

export default async function HomePage() {
  const { settings, episodes } = await getPublicSite();
  const persistent = isDatabaseReachable();
  const featuredEpisodes = episodes.filter((episode) => episode.status === "published" && episode.featured && episode.title.trim()).sort((a, b) => a.order - b.order).slice(0, 5);
  const videoPreviews = episodes.filter((episode) => episode.status === "draft" && episode.youtubeUrl && episode.thumbnailUrl).sort((a, b) => a.order - b.order);
  return (
    <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}>
      <main>
        <section className="hero" aria-labelledby="hero-title" data-sc-act="flow">
          <div className="hero-stage" data-sc-spotlight>
            <div className="hero-image" aria-hidden="true" data-sc-parallax="-1.15" style={settings.heroImageUrl ? { backgroundImage: `linear-gradient(90deg, rgba(3,13,29,.84), rgba(3,22,50,.38) 70%), url("${settings.heroImageUrl}")` } : undefined} />
            <div className="hero-mid-glow" aria-hidden="true" data-sc-parallax="-0.55" />
            <div className="hero-grid-lines" aria-hidden="true" data-sc-parallax="-0.35" />
            <div className="wrap hero-content">
              <div className="hero-copy">
                <span className="hero-kicker"><span className="live-dot" />A PLATFORM FOR THE NEXT GENERATION</span>
                <h1 id="hero-title">{settings.heroHeadline === approvedHeadline ? <>Where Voices Find Purpose and Stories <em className="hero-impact-fade">Create Impact.</em></> : settings.heroHeadline}</h1>
                <p className="hero-subtitle">{settings.heroSubtext}</p>
                <div className="hero-actions">
                  <Link className="button button-primary" prefetch href="/episodes">{settings.heroPrimaryLabel} <ArrowRight size={17} /></Link>
                  <ConnectButton className="button button-ghost" reason="Guest Appearance"><UsersRound size={16} /> {settings.heroSecondaryLabel}</ConnectButton>
                </div>
                <div className="hero-meta"><span className="host-tag"><Mic2 size={15} /> Hosted by Paul Chilufya Mwape</span><span className="reach-tag"><ReachCounter text={settings.socialProof} /></span></div>
              </div>
              <div className="hero-photo-caption" data-sc-parallax="0.4"><AudioLines size={18} /><span>Real voices. Real stories.</span><span className="caption-line" /></div>
            </div>
            <div className="hero-wave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
          </div>
        </section>

        <section className="values-strip" id="discover" aria-label="Listen, discover, connect and grow">
          <div className="wrap values-grid" data-sc-in data-sc-stagger="70">{values.map(({ title, copy, icon: Icon }) => <div key={title} className="value-item"><span className="value-icon"><Icon size={21} strokeWidth={1.8} /></span><span><strong>{title}</strong><small>{copy}</small></span></div>)}</div>
        </section>

        {settings.showFeaturedEpisodes && <section className="section section-episodes" id="episodes">
          <div className="wrap">
            <Reveal className="section-header-row"><div><SectionEyebrow>FEATURED EPISODES</SectionEyebrow><h2>{settings.featuredHeading}</h2><p>Stories that open doors, shift perspectives, and make room for more voices.</p></div><a className="button button-outline" href={settings.youtubeChannel} target="_blank" rel="noreferrer">See More <ArrowUpRight size={16} /></a></Reveal>
            <div data-sc-in data-sc-stagger="90">{featuredEpisodes.length ? <div className="public-episode-grid">{featuredEpisodes.map((episode) => <EpisodeCard key={episode.id} episode={episode} />)}</div> : videoPreviews.length ? <div className="public-episode-grid">{videoPreviews.slice(0, 5).map((episode) => <EpisodeCard key={episode.id} episode={episode} preview />)}</div> : <EpisodeEmptyState channelUrl={settings.youtubeChannel} />}</div>
          </div>
        </section>}

        <section className="section founder-section">
          <div className="wrap founder-layout">
            <div className="founder-image-wrap" data-sc-act="flow"><div className="founder-photo-placeholder" data-sc-reveal="left" data-sc-reveal-at="0.04 0.38"><Image className="founder-portrait" src={FOUNDER_PHOTO} alt={FOUNDER_PHOTO_ALT} fill sizes="(max-width: 820px) 100vw, 45vw" loading="eager" /><span className="photo-note">Paul</span></div><span className="founder-caption"><span>01 / THE HOST</span><span>My Voice Is an Asset TV</span></span></div>
            <Reveal className="founder-copy" delay={120}><SectionEyebrow>MEET THE FOUNDER & HOST</SectionEyebrow><h2>Paul Chilufya Mwape</h2><p className="founder-lede">A voice from Mumbwa, creating space for the next generation to speak with purpose.</p><p>Paul is a third-year Law student at the National Institute of Public Administration (NIPA), passionate about content and helping people. He founded this platform because he believes every voice can create opportunity and impact.</p><Link className="text-link" prefetch href="/about">Discover the story <ArrowRight size={16} /></Link><blockquote><span>“</span><p>You may not have everything, but you have a voice. That voice is an asset. Use it. Own it. Let the world hear it.</p><cite>— Paul Chilufya Mwape</cite></blockquote></Reveal>
          </div>
        </section>

        {settings.showVoicesSection && <section className="section voices-section" data-sc-act="flow">
          <div className="wrap">
            <Reveal className="voices-intro"><SectionEyebrow>THE VOICES WE AMPLIFY</SectionEyebrow><h2>{settings.voicesHeading}</h2><p>From rising artists to community leaders, we make room for voices ready to move something forward.</p></Reveal>
          </div>
          <div className="voices-stage">
            <div className="voices-rail" data-sc-pan="0.04">
              {audiences.map((item, index) => (
                <div key={item} className={`audience-card audience-card-${index + 1}`} data-sc-tilt="6">
                  <span className="audience-number">0{index + 1}</span>
                  <span className="audience-label">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="wrap">
            <Reveal className="voices-note"><div className="voices-image" /><div><span className="voices-note-mark"><AudioLines size={22} /></span><p>Your story deserves to be heard.</p><ConnectButton className="text-link" reason="Share My Story">Share your story <ArrowUpRight size={15} /></ConnectButton></div></Reveal>
          </div>
        </section>}

        {settings.showRecognitionSection && <section className="impact-band" data-sc-in>
          <div className="impact-orb" aria-hidden="true" data-sc-magnet="0.18"><Mic2 size={82} strokeWidth={1.2} /></div>
          <div className="wrap impact-inner"><div><SectionEyebrow>RECOGNITION & IMPACT</SectionEyebrow><h2>{settings.recognitionHeading}</h2><p>Verified milestones and recognition will be shared here as the platform grows.</p></div><Link className="button button-ghost" prefetch href="/recognition">Explore recognition <ArrowRight size={16} /></Link><div className="impact-wave" aria-hidden="true"><AudioLines size={128} strokeWidth={1} /></div></div>
        </section>}

        {settings.showConnectSection && <section className="section connect-section" id="connect" data-sc-act="flow">
          <div className="wrap connect-heading"><div><SectionEyebrow>LET’S CONNECT</SectionEyebrow><h2>{settings.connectHeading}</h2><p>Have a story to share, an idea to discuss, or an opportunity to explore? We’d love to hear from you.</p></div><WhatsAppCard phone={settings.phone} /></div>
          <div className="wrap connect-form-wrap"><Reveal><ContactForm persistent={persistent} /></Reveal><div className="connect-aside" data-sc-in><div className="connect-studio" /><div className="connect-aside-copy"><span className="section-eyebrow">YOUR VOICE MATTERS</span><p>Have a story to share, an idea to discuss, or an opportunity to explore?</p><ConnectButton className="text-link">Open a short form <ArrowRight size={15} /></ConnectButton></div></div></div>
        </section>}
      </main>
    </SiteLayout>
  );
}

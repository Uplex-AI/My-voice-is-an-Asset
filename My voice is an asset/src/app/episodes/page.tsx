import { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { EpisodeCard, EpisodeEmptyState } from "@/components/public-blocks";
import { getPublicSite } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Episodes", description: "Watch conversations from My Voice Is an Asset TV. Each episode links directly to its YouTube video.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "Episodes | My Voice Is an Asset TV", description: "Watch conversations from My Voice Is an Asset TV. Each episode links directly to its YouTube video." }, twitter: { card: "summary_large_image", title: "Episodes | My Voice Is an Asset TV", description: "Watch conversations from My Voice Is an Asset TV. Each episode links directly to its YouTube video." } };

export default async function EpisodesPage() {
  const { episodes, settings } = await getPublicSite();
  const listed = [...episodes].filter((episode) => episode.youtubeUrl.trim()).sort((a, b) => a.order - b.order);
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>THE CONVERSATIONS</SectionEyebrow><h1>Stories worth hearing.</h1><p>Discover the people, ideas, and experiences shaping what comes next. Episode cards open directly to their video on YouTube.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap" data-sc-in data-sc-stagger="70">
      {listed.length ? <><div className="section-header-row"><div><SectionEyebrow>ALL EPISODES</SectionEyebrow><h2>Watch and discover.</h2></div><a className="button button-outline" href={settings.youtubeChannel} target="_blank" rel="noreferrer">See More on YouTube <ArrowUpRight size={16} /></a></div><div className="episode-grid">{listed.map((episode) => <EpisodeCard key={episode.id} episode={episode} preview={episode.status !== "published" || !episode.title.trim()} />)}</div></> : <EpisodeEmptyState channelUrl={settings.youtubeChannel} />}
      <div className="episode-channel-callout"><span className="section-eyebrow">FOLLOW THE CHANNEL</span><h2>More voices are coming.</h2><p>Subscribe to My Voice Is an Asset TV on YouTube for new conversations and stories.</p><a className="button button-primary" href={settings.youtubeChannel} target="_blank" rel="noreferrer">Visit YouTube channel <ArrowUpRight size={16} /></a></div>
    </div></section>
  </main></SiteLayout>;
}

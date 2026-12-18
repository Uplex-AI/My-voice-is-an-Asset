import { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiteLayout, SectionEyebrow } from "@/components/site-shell";
import { ContactForm, WhatsAppCard } from "@/components/public-blocks";
import { getPublicSite, isDatabaseReachable } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact", description: "Share a story, idea, collaboration, or opportunity with My Voice Is an Asset TV.", openGraph: { type: "website", siteName: "My Voice Is an Asset TV", title: "Contact | My Voice Is an Asset TV", description: "Share a story, idea, collaboration, or opportunity with My Voice Is an Asset TV." }, twitter: { card: "summary_large_image", title: "Contact | My Voice Is an Asset TV", description: "Share a story, idea, collaboration, or opportunity with My Voice Is an Asset TV." } };

export default async function ConnectPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { settings } = await getPublicSite();
  const { reason = "" } = await searchParams;
  const whatsapp = settings.phone.replace(/\D/g, "") || "260779443025";
  return <SiteLayout channelUrl={settings.youtubeChannel} phone={settings.phone}><main>
    <section className="page-intro" data-sc-act="flow"><div className="wrap" data-sc-in><SectionEyebrow>LET’S CONNECT</SectionEyebrow><h1>Have a story to share?</h1><p>Have a story to share, an idea to discuss, or an opportunity to explore? We’d love to hear from you.</p></div></section>
    <section className="page-body" data-sc-act="flow"><div className="wrap contact-page-grid"><div data-sc-in><ContactForm persistent={isDatabaseReachable()} initialReason={reason} /></div><aside className="contact-page-aside"><SectionEyebrow>START A CONVERSATION</SectionEyebrow><h2>Choose what works for you.</h2><p>Reach out directly or send us a note. We’re here to hear what you have to say.</p><a className="contact-detail" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer"><span className="contact-detail-icon"><Phone size={16} /></span><span><small>Call or WhatsApp</small><br />{settings.phone}</span></a><a className="contact-detail" href={`mailto:${settings.email}`}><span className="contact-detail-icon"><Mail size={16} /></span><span><small>Email</small><br />{settings.email}</span></a><div className="contact-detail"><span className="contact-detail-icon"><MapPin size={16} /></span><span><small>Based in</small><br />Zambia</span></div><div style={{ marginTop: 24 }}><WhatsAppCard compact phone={settings.phone} whatsappNumber={whatsapp} /></div></aside></div></section>
  </main></SiteLayout>;
}

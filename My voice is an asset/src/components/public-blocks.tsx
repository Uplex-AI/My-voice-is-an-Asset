"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Play, Send } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp-popup";
import { EMAIL_ADDRESS, PHONE_DISPLAY, WHATSAPP_NUMBER, YOUTUBE_CHANNEL } from "@/lib/constants";
import type { Episode } from "@/lib/store";

const reasons = ["Guest Appearance", "Collaboration", "Share My Story", "Partnership", "General Enquiry", "Other"];

export function ContactForm({
  persistent = false,
  initialReason = "",
  compact = false,
  onSuccess,
}: {
  persistent?: boolean;
  initialReason?: string;
  compact?: boolean;
  onSuccess?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Please check the form and try again.");
      setNotice(result.message || "Thanks for reaching out.");
      form.reset();
      if (onSuccess) window.setTimeout(onSuccess, 700);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not submit your message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`contact-form-card${compact ? " contact-form-card-compact" : ""}`}>
      {!compact && <div className="preview-form-note"><span className="preview-dot" />{persistent ? "Your message is saved and reviewed by the team." : "Preview only: messages are temporary and will not remain after the server restarts."}</div>}
      <form onSubmit={submit}>
        <div className="form-grid">
          <label>Full name<input name="fullName" placeholder="Enter your full name" autoComplete="name" required minLength={2} autoFocus={compact} /></label>
          <label>Email address<input name="email" type="email" placeholder="Enter your email address" autoComplete="email" required /></label>
          <label>Phone number<input name="phone" type="tel" placeholder="Enter your phone number" autoComplete="tel" required /></label>
          <label>Why are you reaching out?<select name="reason" defaultValue={reasons.includes(initialReason) ? initialReason : ""} required><option value="" disabled>Select your reason</option>{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select></label>
          <label className="form-full">Your message<textarea name="message" placeholder="Tell us a little more..." rows={compact ? 3 : 4} required minLength={5} /></label>
        </div>
        <button className="button button-primary form-submit" type="submit" disabled={busy}>{busy ? "Sending…" : "Send Message"}{!busy && <Send size={16} />}</button>
        {notice && <p className="form-feedback form-success"><Check size={16} />{notice}</p>}
        {error && <p className="form-feedback form-error" role="alert">{error}</p>}
      </form>
    </div>
  );
}

export function WhatsAppCard({ compact = false, phone = PHONE_DISPLAY, whatsappNumber = phone.replace(/\D/g, "") || WHATSAPP_NUMBER }: { compact?: boolean; phone?: string; whatsappNumber?: string }) {
  return (
    <a className={`whatsapp-card${compact ? " whatsapp-card-compact" : ""}`} href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
      <span className="whatsapp-icon"><WhatsAppIcon size={22} /></span>
      <span><small>Prefer WhatsApp?</small><strong>Chat with us</strong><em>{phone}</em></span>
      <ArrowUpRight className="whatsapp-arrow" size={18} />
    </a>
  );
}

export function EpisodeCard({ episode, preview = false }: { episode: Episode; preview?: boolean }) {
  return (
    <a className={`episode-card${preview ? " episode-card-preview" : ""}`} href={episode.youtubeUrl} target="_blank" rel="noopener noreferrer">
      <div className="episode-image" style={{ backgroundImage: `url("${episode.thumbnailUrl}")` }}>
        <span className="episode-watch"><Play size={12} fill="currentColor" /> {preview ? "Video preview" : "Watch on YouTube"}</span>
        <span className="episode-play" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
      </div>
      <div className="episode-card-copy"><span className="episode-category">{preview ? "Details pending" : episode.category || "Conversation"}</span><h3>{preview ? "Video preview" : episode.title}</h3><p>{preview ? "Title and guest details are awaiting confirmation." : episode.guestName ? `With ${episode.guestName}` : "A My Voice Is an Asset TV conversation"}</p><span className="episode-open">Watch on YouTube <ArrowUpRight size={15} /></span></div>
    </a>
  );
}

export function EpisodeEmptyState({ channelUrl = YOUTUBE_CHANNEL }: { channelUrl?: string }) {
  return (
    <div className="episode-empty">
      <div className="empty-mark"><Play size={22} fill="currentColor" /></div>
      <div><span className="section-eyebrow">THE NEXT CONVERSATION</span><h3>New voices are on the way.</h3><p>We’re preparing the next set of conversations. Visit our YouTube channel for the latest.</p></div>
      <a className="button button-outline" href={channelUrl} target="_blank" rel="noreferrer">See More on YouTube <ArrowUpRight size={16} /></a>
    </div>
  );
}

export function ChannelButton({ children = "See More on YouTube" }: { children?: React.ReactNode }) {
  return <a className="text-link" href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer">{children}<ArrowRight size={16} /></a>;
}

export function ContactLinks() {
  return <div className="contact-links"><a href={`mailto:${EMAIL_ADDRESS}`}><span className="contact-link-icon">@</span><span><small>Email us</small><strong>{EMAIL_ADDRESS}</strong></span></a><Link href="/connect"><span className="contact-link-icon"><Send size={16} /></span><span><small>Send a message</small><strong>Tell us what’s on your mind</strong></span></Link></div>;
}

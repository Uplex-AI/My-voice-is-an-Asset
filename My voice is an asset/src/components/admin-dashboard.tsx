"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowDown, ArrowDownUp, ArrowLeft, ArrowUp, Award, BarChart3, Check, ChevronDown,
  Clock3, ExternalLink, FileImage, GripVertical, LayoutDashboard, LogOut, Mail, Menu, MessageSquare,
  Mic2, MoreHorizontal, Pencil, Play, Plus, Save, Search, Settings, ShieldCheck, Trash2, Upload,
  Users, X,
} from "lucide-react";
import type { AppIdentity } from "@/lib/auth";
import type { ContactMessage, Episode, Profile, Recognition, SiteSettings } from "@/lib/store";
import { AdminLogin } from "@/components/admin-login";

type DashboardData = {
  storageMode: "neon" | "memory";
  analyticsAvailable: false;
  admin: AppIdentity;
  episodes: Episode[];
  messages: ContactMessage[];
  guests: Profile[];
  team: Profile[];
  recognition: Recognition[];
  settings: SiteSettings;
};

type TabKey = "overview" | "messages" | "episodes" | "guests" | "team" | "recognition" | "media" | "pages" | "settings";
const tabs: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "messages", label: "Messages", icon: Mail },
  { key: "episodes", label: "Episodes", icon: Play },
  { key: "guests", label: "Guests", icon: Users },
  { key: "team", label: "The Team", icon: Users },
  { key: "recognition", label: "Recognition", icon: Award },
  { key: "media", label: "Media library", icon: FileImage },
  { key: "pages", label: "Pages editor", icon: Pencil },
  { key: "settings", label: "Settings", icon: Settings },
];

function csrfHeaders(): Record<string, string> {
  const match = document.cookie.match(/(?:^|;\s*)mv_csrf=([^;]+)/);
  return match ? { "X-CSRF-Token": decodeURIComponent(match[1]) } : {};
}

async function postAdmin(body: Record<string, unknown>) {
  const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", ...csrfHeaders() }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not save this change.");
  return result;
}

export function AdminDashboard({ identity }: { identity: AppIdentity }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [messageFilter, setMessageFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingEpisode, setEditingEpisode] = useState<Episode | null | "new">(null);
  const [editingProfile, setEditingProfile] = useState<{ kind: "guest" | "team"; profile: Profile } | null>(null);
  const [recognitionForm, setRecognitionForm] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load dashboard data.");
      setData(result as DashboardData);
      setSettings(result.settings as SiteSettings);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 3200); return () => window.clearTimeout(timer); }, [toast]);

  async function runAction(action: () => Promise<void>, success: string) {
    try { await action(); await refresh(); setToast(success); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "The change could not be saved."); }
  }

  async function saveEpisode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const current = editingEpisode && editingEpisode !== "new" ? editingEpisode : null;
    const episode: Partial<Episode> & { youtubeUrl: string } = {
      id: current?.id,
      title: String(form.get("title") || ""),
      guestName: String(form.get("guestName") || ""),
      youtubeUrl: String(form.get("youtubeUrl") || ""),
      thumbnailUrl: String(form.get("thumbnailUrl") || ""),
      description: String(form.get("description") || ""),
      category: String(form.get("category") || ""),
      featured: form.get("featured") === "on",
      status: form.get("status") === "published" ? "published" : "draft",
    };
    await runAction(async () => { await postAdmin({ action: "episode.save", episode }); setEditingEpisode(null); }, current ? "Episode updated." : "Episode added.");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingProfile) return;
    const form = new FormData(event.currentTarget);
    const profile: Profile = {
      id: editingProfile.profile.id,
      name: String(form.get("name") || ""),
      role: String(form.get("role") || ""),
      bio: String(form.get("bio") || ""),
      photoUrl: String(form.get("photoUrl") || ""),
    };
    await runAction(async () => { await postAdmin({ action: "profile.save", kind: editingProfile.kind, profile }); setEditingProfile(null); }, "Profile saved.");
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const current = settings ?? data?.settings;
    if (!current) return;
    const read = (key: string, fallback: string) => form.has(key) ? String(form.get(key) || "") : fallback;
    const checkbox = (key: string, fallback: boolean) => form.has(`${key}__present`) ? form.get(key) === "on" : fallback;
    const next: SiteSettings = {
      ...current,
      heroHeadline: read("heroHeadline", current.heroHeadline),
      heroSubtext: read("heroSubtext", current.heroSubtext),
      socialProof: read("socialProof", current.socialProof),
      heroImageUrl: read("heroImageUrl", current.heroImageUrl),
      heroPrimaryLabel: read("heroPrimaryLabel", current.heroPrimaryLabel),
      heroSecondaryLabel: read("heroSecondaryLabel", current.heroSecondaryLabel),
      featuredHeading: read("featuredHeading", current.featuredHeading),
      voicesHeading: read("voicesHeading", current.voicesHeading),
      recognitionHeading: read("recognitionHeading", current.recognitionHeading),
      connectHeading: read("connectHeading", current.connectHeading),
      showFeaturedEpisodes: checkbox("showFeaturedEpisodes", current.showFeaturedEpisodes),
      showVoicesSection: checkbox("showVoicesSection", current.showVoicesSection),
      showRecognitionSection: checkbox("showRecognitionSection", current.showRecognitionSection),
      showConnectSection: checkbox("showConnectSection", current.showConnectSection),
      phone: read("phone", current.phone),
      email: read("email", current.email),
      youtubeChannel: read("youtubeChannel", current.youtubeChannel),
    };
    await runAction(async () => { await postAdmin({ action: "settings.save", settings: next }); }, "Settings saved.");
  }

  async function saveRecognition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const entry = { title: String(form.get("title") || ""), description: String(form.get("description") || ""), year: String(form.get("year") || "") };
    await runAction(async () => { await postAdmin({ action: "recognition.save", entry }); setRecognitionForm(false); }, "Recognition entry added.");
  }

  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST", headers: csrfHeaders() });
    if (!response.ok) { setError("Sign out failed. Refresh the workspace and try again."); return; }
    window.location.assign("/admin/login");
  }

  const currentTitle = tabs.find((item) => item.key === tab)?.label ?? "Overview";
  const filteredMessages = useMemo(() => (data?.messages ?? []).filter((message) =>
    (messageFilter === "All" || message.status === messageFilter) &&
    `${message.fullName} ${message.email} ${message.phone} ${message.reason} ${message.message}`.toLowerCase().includes(search.toLowerCase())
  ), [data, messageFilter, search]);

  function changeTab(next: TabKey) { setTab(next); setMobileSidebar(false); setError(""); }

  function renderOverview() {
    const episodes = data?.episodes ?? [];
    const messages = data?.messages ?? [];
    return <>
      <div className="admin-welcome-row"><div><span className="admin-eyebrow">WORKSPACE OVERVIEW</span><h2>Welcome, {identity.name.split(" ")[0]}.</h2><p>Here’s a quick look at your My Voice Is an Asset TV workspace.</p></div><div className="admin-date-chip"><Clock3 size={15} /> {data?.storageMode === "neon" ? "Neon connected" : "Local preview"}</div></div>
      <div className="admin-preview-warning"><span className="preview-dot" /><div><strong>{data?.storageMode === "neon" ? "Neon storage is connected" : "Local memory mode"}</strong><p>{data?.storageMode === "neon" ? "Episodes, messages, profiles, recognition, and site settings are saved in your Neon database." : "Changes are temporary and reset when the local server restarts. Add DATABASE_URL and run `pnpm db:setup` to enable persistent Neon storage."}</p></div><span className="admin-warning-tag">{data?.storageMode === "neon" ? "PERSISTENT" : "LOCAL ONLY"}</span></div>
      <div className="admin-stat-grid">
        <article className="admin-stat-card admin-stat-card--episodes"><span className="admin-stat-icon blue"><Play size={18} /></span><div><span>Episode records</span><strong>{episodes.length}</strong><small>{episodes.filter((item) => item.status === "draft").length} drafts · {episodes.filter((item) => item.status === "published").length} published</small></div></article>
        <article className="admin-stat-card admin-stat-card--messages"><span className="admin-stat-icon green"><Mail size={18} /></span><div><span>Contact messages</span><strong>{messages.length}</strong><small>{data?.storageMode === "neon" ? "Saved in Neon" : "Local memory only"}</small></div></article>
        <article className="admin-stat-card admin-stat-card--visitors admin-stat-muted"><span className="admin-stat-icon indigo"><BarChart3 size={18} /></span><div><span>Website visitors</span><strong>Unavailable</strong><small>Connect persistent analytics later</small></div></article>
      </div>
      <div className="admin-panel-grid">
        <section className="admin-panel admin-panel--messages"><div className="admin-panel-head"><div><h3>Recent messages</h3><p>Latest contact enquiries.</p></div><button className="admin-link-button" onClick={() => changeTab("messages")}>View all <ArrowRightIcon /></button></div>
          {messages.length ? <div className="admin-message-list">{messages.slice(0,4).map((message) => <div className="admin-message-row" key={message.id}><span className="admin-message-avatar">{message.fullName.split(" ").map((part) => part[0]).slice(0,2).join("")}</span><div><strong>{message.fullName}</strong><small>{message.reason} · {new Date(message.createdAt).toLocaleString()}</small></div><span className={`status-pill status-${message.status.toLowerCase().replace(" ", "-")}`}>{message.status}</span></div>)}</div> : <div className="admin-empty"><Mail size={22} /><strong>No messages yet</strong><span>New contact submissions will appear here.</span></div>}
        </section>
        <section className="admin-panel admin-panel--actions"><div className="admin-panel-head"><div><h3>Quick actions</h3><p>Jump into the things you do most.</p></div><MoreHorizontal size={20} /></div><div className="quick-action-grid"><button className="qa-blue" onClick={() => { changeTab("episodes"); setEditingEpisode("new"); }}><span><Plus size={19} /></span><strong>Add episode</strong><small>Paste a YouTube link</small></button><button className="qa-green" onClick={() => changeTab("guests")}><span><Users size={19} /></span><strong>Manage guests</strong><small>Update guest profiles</small></button><button className="qa-violet" onClick={() => changeTab("pages")}><span><Pencil size={19} /></span><strong>Edit homepage</strong><small>Change headline or text</small></button><button className="qa-amber" onClick={() => changeTab("settings")}><span><Settings size={19} /></span><strong>Site settings</strong><small>Contact and channel links</small></button></div></section>
      </div>
      <section className="admin-panel admin-episode-panel admin-panel--drafts"><div className="admin-panel-head"><div><h3>Episode drafts</h3><p>Your supplied video links are ready for titles and guest details.</p></div><button className="admin-link-button" onClick={() => changeTab("episodes")}>Manage episodes <ArrowRightIcon /></button></div>
        <div className="admin-draft-list">{episodes.filter((episode) => episode.status === "draft").map((episode) => <div className="admin-draft-row" key={episode.id}><span className="draft-thumb"><Play size={15} /></span><div><strong>{episode.title || "Title to be added"}</strong><small>{episode.guestName || "Guest to be confirmed"}</small></div><a href={episode.youtubeUrl} target="_blank" rel="noreferrer">Open video <ExternalLink size={13} /></a></div>)}</div>
      </section>
    </>;
  }

  function renderEpisodes() {
    const episodes = data?.episodes ?? [];
    const sorted = [...episodes].sort((a, b) => a.order - b.order);
    return <>
      <div className="admin-welcome-row"><div><span className="admin-eyebrow">YOUTUBE LINKS</span><h2>Episodes</h2><p>Add a title and guest, then publish. Visitors open the linked YouTube video—there is no on-site player.</p></div><button className="button button-primary" onClick={() => setEditingEpisode("new")}><Plus size={16} /> Add episode</button></div>
      <div className="admin-preview-warning compact-warning"><span className="preview-dot" /><p>{data?.storageMode === "neon" ? "Episode changes are saved in Neon." : "Episode changes are temporary until DATABASE_URL is configured."}</p></div>
      <div className="admin-episode-table"><div className="admin-table-head"><span>Episode</span><span>Guest</span><span>Visibility</span><span>Actions</span></div>
        {sorted.map((episode, index) => <div className="admin-episode-row" key={episode.id} draggable onDragStart={() => setDragging(episode.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (dragging && dragging !== episode.id) { const ids = sorted.map((item) => item.id); const from = ids.indexOf(dragging); const to = ids.indexOf(episode.id); ids.splice(to, 0, ids.splice(from,1)[0]); void runAction(() => postAdmin({ action: "episode.reorder", ids }), "Episode order updated."); } setDragging(null); }} onDragEnd={() => setDragging(null)}>
          <div className="admin-episode-name"><button className="drag-handle" aria-label={`Drag to reorder ${episode.title || "episode draft"}`}><GripVertical size={17} /></button><span className="admin-yt-thumb" style={{ backgroundImage: `url("${episode.thumbnailUrl}")` }}><Play size={12} fill="currentColor" /></span><div><strong>{episode.title || "Title to be added"}</strong><small><a href={episode.youtubeUrl} target="_blank" rel="noreferrer">Open YouTube link <ExternalLink size={11} /></a></small></div></div>
          <span className="admin-guest-cell">{episode.guestName || <em>To be confirmed</em>}</span><span className={`admin-visibility ${episode.status}`}>{episode.status === "published" ? "Published" : "Draft"}</span><div className="admin-row-actions"><button title="Edit episode" onClick={() => setEditingEpisode(episode)}><Pencil size={15} /></button><button title="Delete episode" onClick={() => window.confirm("Delete this episode?") && void runAction(() => postAdmin({ action: "episode.delete", id: episode.id }), "Episode removed.")}><Trash2 size={15} /></button><span className="row-number">{String(index + 1).padStart(2,"0")}</span></div>
        </div>)}
        {!sorted.length && <div className="admin-empty"><Play size={22} /><strong>No episodes yet</strong><span>Add a YouTube video link to get started.</span></div>}
      </div>
      {editingEpisode !== null && <div className="modal-backdrop" role="presentation" onClick={() => setEditingEpisode(null)}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="episode-modal-title" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="admin-eyebrow">YOUTUBE LINK</span><h3 id="episode-modal-title">{editingEpisode === "new" ? "Add an episode" : "Edit episode"}</h3></div><button className="icon-button" onClick={() => setEditingEpisode(null)} aria-label="Close"><X size={18} /></button></div><form className="admin-form-grid" onSubmit={saveEpisode} key={editingEpisode === "new" ? "new" : editingEpisode.id}>
        <label className="field-wide">YouTube video URL<input name="youtubeUrl" type="url" required defaultValue={editingEpisode === "new" ? "" : editingEpisode.youtubeUrl} placeholder="https://youtu.be/..." /></label>
        <label>Episode title<input name="title" required={false} defaultValue={editingEpisode === "new" ? "" : editingEpisode.title} placeholder="Add the confirmed episode title" /></label><label>Guest name<input name="guestName" defaultValue={editingEpisode === "new" ? "" : editingEpisode.guestName} placeholder="Guest name (optional)" /></label>
        <label>Thumbnail URL<input name="thumbnailUrl" defaultValue={editingEpisode === "new" ? "" : editingEpisode.thumbnailUrl} placeholder="Optional image URL" /></label><label>Category<input name="category" defaultValue={editingEpisode === "new" ? "" : editingEpisode.category} placeholder="e.g. Conversation" /></label>
        <label className="field-wide">Short description<textarea name="description" rows={3} defaultValue={editingEpisode === "new" ? "" : editingEpisode.description} placeholder="A short summary (optional)" /></label>
        <label>Publication<select name="status" defaultValue={editingEpisode === "new" ? "draft" : editingEpisode.status}><option value="draft">Save as draft</option><option value="published">Publish</option></select></label><label className="checkbox-field"><input type="checkbox" name="featured" defaultChecked={editingEpisode !== "new" && editingEpisode.featured} /> Feature on homepage</label>
        <div className="field-wide form-footnote">A published episode needs a confirmed title. Clicking a public episode always opens its saved YouTube video.</div><div className="field-wide modal-actions"><button type="button" className="button button-outline" onClick={() => setEditingEpisode(null)}>Cancel</button><button type="submit" className="button button-primary"><Save size={15} /> Save episode</button></div>
      </form></section></div>}
    </>;
  }

  function renderMessages() {
    const messages = data?.messages ?? [];
    return <>
      <div className="admin-welcome-row"><div><span className="admin-eyebrow">CONTACT INBOX</span><h2>Messages</h2><p>Manage contact enquiries from visitors.</p></div><div className="message-count-chip"><Mail size={16} /> {messages.length} total</div></div>
      <div className="admin-preview-warning compact-warning"><span className="preview-dot" /><p>{data?.storageMode === "neon" ? "Messages are saved in Neon. Email notifications are not enabled." : "Messages are held in local memory and disappear when the server restarts. Email notifications are not enabled."}</p></div>
      <div className="admin-panel inbox-panel"><div className="inbox-toolbar"><div className="admin-search"><Search size={16} /><input aria-label="Search messages" placeholder="Search messages…" value={search} onChange={(event) => setSearch(event.target.value)} /></div><select value={messageFilter} onChange={(event) => setMessageFilter(event.target.value)} aria-label="Filter messages"><option>All</option><option>New</option><option>In Progress</option><option>Replied</option><option>Archived</option></select></div>
        {filteredMessages.length ? <div className="inbox-list">{filteredMessages.map((message) => <article className="inbox-message" key={message.id}><div className="inbox-message-top"><span className="admin-message-avatar large">{message.fullName.split(" ").map((part) => part[0]).slice(0,2).join("")}</span><div className="inbox-message-person"><strong>{message.fullName}</strong><a href={`mailto:${message.email}`}>{message.email}</a>{message.phone && <small>{message.phone}</small>}</div><span className="inbox-reason">{message.reason}</span><select aria-label={`Status for ${message.fullName}`} value={message.status} onChange={(event) => void runAction(() => postAdmin({ action: "message.status", id: message.id, status: event.target.value }), "Message status updated.")}><option>New</option><option>In Progress</option><option>Replied</option><option>Archived</option></select></div><p>{message.message}</p><small className="inbox-time"><Clock3 size={12} /> {new Date(message.createdAt).toLocaleString()}</small></article>)}</div> : <div className="admin-empty large-empty"><Mail size={25} /><strong>{messages.length ? "No messages match this filter" : "Your inbox is clear"}</strong><span>New contact submissions will appear here.</span></div>}
      </div>
    </>;
  }

  function renderProfiles(kind: "guest" | "team") {
    const list = kind === "guest" ? data?.guests ?? [] : data?.team ?? [];
    const title = kind === "guest" ? "Guests" : "The Team";
    return <>
      <div className="admin-welcome-row"><div><span className="admin-eyebrow">PROFILE MANAGEMENT</span><h2>{title}</h2><p>{kind === "guest" ? "Add only confirmed guest details; unknown bios and photos stay blank." : "Manage the three platform profiles. Two profiles are open for details."}</p></div><button className="button button-primary" onClick={() => setEditingProfile({ kind, profile: { id: "", name: "", role: kind === "guest" ? "Guest" : "Team member", bio: "", photoUrl: "" } })}><Plus size={16} /> Add {kind === "guest" ? "guest" : "team member"}</button></div>
      <div className="admin-preview-warning compact-warning"><span className="preview-dot" /><p>{data?.storageMode === "neon" ? "Profile changes are saved in Neon." : "Profile changes are temporary until DATABASE_URL is configured."}</p></div>
      <div className="admin-profile-grid">{list.map((profile) => <article className="admin-profile-card" key={profile.id}><div className="admin-profile-avatar">{profile.name ? profile.name.split(/\s+/).map((part) => part[0]).slice(0,2).join("") : <Users size={20} />}</div><span className="admin-eyebrow">{profile.name ? profile.role || (kind === "guest" ? "Guest" : "Team member") : "DETAILS TO BE ADDED"}</span><h3>{profile.name || "Team member"}</h3><p>{profile.bio || (kind === "guest" ? "Profile details can be added when confirmed." : "Add this team member’s name, role, and short bio when ready.")}</p><div className="admin-profile-actions"><button onClick={() => setEditingProfile({ kind, profile })}><Pencil size={14} /> Edit</button>{!(kind === "team" && profile.id === "team-paul") && <button className="danger-link" onClick={() => window.confirm(`Remove ${profile.name || "this profile"}?`) && void runAction(() => postAdmin({ action: "profile.delete", kind, id: profile.id }), "Profile removed.")}><Trash2 size={14} /> Remove</button>}</div></article>)}</div>
      {editingProfile?.kind === kind && <div className="modal-backdrop" role="presentation" onClick={() => setEditingProfile(null)}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="admin-eyebrow">EDIT PROFILE</span><h3 id="profile-modal-title">{editingProfile.profile.name || `Add ${kind}`}</h3></div><button className="icon-button" onClick={() => setEditingProfile(null)} aria-label="Close"><X size={18} /></button></div><form className="admin-form-grid" onSubmit={saveProfile} key={editingProfile.profile.id || "new-profile"}><label>Name<input name="name" defaultValue={editingProfile.profile.name} required placeholder="Full name" /></label><label>Role or category<input name="role" defaultValue={editingProfile.profile.role} placeholder={kind === "guest" ? "e.g. Artist" : "e.g. Production"} /></label><label className="field-wide">Short bio<textarea name="bio" rows={4} defaultValue={editingProfile.profile.bio} placeholder="Add only approved information" /></label><label className="field-wide">Photo URL<input name="photoUrl" type="url" defaultValue={editingProfile.profile.photoUrl} placeholder="Add an approved portrait URL later" /></label><div className="field-wide modal-actions"><button type="button" className="button button-outline" onClick={() => setEditingProfile(null)}>Cancel</button><button type="submit" className="button button-primary"><Save size={15} /> Save profile</button></div></form></section></div>}
    </>;
  }

  function renderRecognition() {
    const entries = data?.recognition ?? [];
    return <><div className="admin-welcome-row"><div><span className="admin-eyebrow">VERIFIED MILESTONES ONLY</span><h2>Recognition</h2><p>Keep awards, milestones, and media features factual and verified.</p></div><button className="button button-primary" onClick={() => setRecognitionForm(true)}><Plus size={16} /> Add recognition</button></div><div className="admin-preview-warning compact-warning"><span className="preview-dot" /><p>Do not add unverified awards or impact figures. {data?.storageMode === "neon" ? "Changes are saved in Neon." : "Changes stay local until DATABASE_URL is configured."}</p></div>
      {entries.length ? <div className="admin-profile-grid">{entries.map((entry) => <article className="admin-profile-card" key={entry.id}><div className="admin-profile-avatar"><Award size={21} /></div><span className="admin-eyebrow">{entry.year || "MILESTONE"}</span><h3>{entry.title}</h3><p>{entry.description}</p><div className="admin-profile-actions"><button className="danger-link" onClick={() => window.confirm("Remove this entry from this Preview session?") && void runAction(() => postAdmin({ action: "recognition.delete", id: entry.id }), "Entry removed.")}><Trash2 size={14} /> Remove</button></div></article>)}</div> : <div className="admin-empty large-empty"><Award size={26} /><strong>No recognition entries yet</strong><span>When verified details are available, add them here.</span></div>}
      {recognitionForm && <div className="modal-backdrop" role="presentation" onClick={() => setRecognitionForm(false)}><section className="admin-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="admin-eyebrow">VERIFIED CONTENT</span><h3>Add recognition</h3></div><button className="icon-button" onClick={() => setRecognitionForm(false)} aria-label="Close"><X size={18} /></button></div><form className="admin-form-grid" onSubmit={saveRecognition}><label className="field-wide">Title<input name="title" required placeholder="Award or milestone" /></label><label>Year<input name="year" placeholder="e.g. 2026" /></label><label className="field-wide">Description<textarea name="description" rows={3} placeholder="Short verified description" /></label><div className="field-wide modal-actions"><button type="button" className="button button-outline" onClick={() => setRecognitionForm(false)}>Cancel</button><button className="button button-primary" type="submit"><Save size={15} /> Save entry</button></div></form></section></div>}
    </>;
  }

  function renderMedia() {
    return <><div className="admin-welcome-row"><div><span className="admin-eyebrow">IMAGES & BRAND ASSETS</span><h2>Media library</h2><p>Keep approved photos and graphics together for episodes, guests, and pages.</p></div></div><div className="admin-preview-warning"><span className="preview-dot" /><div><strong>Media uploads are not connected</strong><p>Neon stores content and messages, not image files. Use the bundled site visuals or add approved HTTPS image URLs.</p></div></div><div className="media-preview-grid"><article className="media-preview-card"><div className="media-preview-image hero-preview-image" /><strong>Podcast studio scene</strong><small>Homepage hero · generated concept visual</small></article><article className="media-preview-card"><div className="media-preview-image community-preview-image" /><strong>Community conversation</strong><small>The Voices We Amplify · generated concept visual</small></article><article className="media-preview-card"><div className="media-preview-image mic-preview-image" /><strong>Microphone detail</strong><small>Connect section · generated concept visual</small></article><div className="media-upload-placeholder"><Upload size={21} /><strong>Upload media</strong><span>Image uploads are not configured.</span><button disabled>Not configured</button></div></div></>;
  }

  function renderPages() {
    if (!settings) return null;
    return <>
      <div className="admin-welcome-row"><div><span className="admin-eyebrow">HOMEPAGE / PAGES EDITOR</span><h2>Edit the homepage</h2><p>Adjust copy, hero art, button labels, and section visibility.</p></div></div>
      <form className="admin-panel admin-settings-form" onSubmit={saveSettings}>
        <div className="admin-panel-head"><div><h3>Hero content</h3><p>Changes are visible on the public homepage immediately.</p></div><span className="temporary-pill">{data?.storageMode === "neon" ? "Saved to Neon" : "Local only"}</span></div>
        <label>Headline <span className="field-note">The approved exact wording is prefilled.</span><input name="heroHeadline" defaultValue={settings.heroHeadline} maxLength={140} /></label>
        <label>Supporting line<textarea name="heroSubtext" defaultValue={settings.heroSubtext} rows={3} maxLength={280} /></label>
        <label>Hero image URL <span className="field-note">Optional HTTPS image URL; blank uses the cleaned studio image.</span><input name="heroImageUrl" type="url" defaultValue={settings.heroImageUrl} placeholder="https://…" /></label>
        <div className="admin-settings-two-col"><label>Primary button label<input name="heroPrimaryLabel" defaultValue={settings.heroPrimaryLabel} maxLength={40} /></label><label>Secondary button label<input name="heroSecondaryLabel" defaultValue={settings.heroSecondaryLabel} maxLength={40} /></label></div>
        <label>Social-proof text<input name="socialProof" defaultValue={settings.socialProof} maxLength={80} /></label>
        <p className="field-note">The current value, “About 8.3M views on Facebook,” was supplied by the owner.</p>
        <div className="admin-panel-head"><div><h3>Section headings</h3><p>Short titles shown on the homepage.</p></div></div>
        <div className="admin-settings-two-col"><label>Featured episodes<input name="featuredHeading" defaultValue={settings.featuredHeading} maxLength={100} /></label><label>Voices section<input name="voicesHeading" defaultValue={settings.voicesHeading} maxLength={100} /></label><label>Recognition section<input name="recognitionHeading" defaultValue={settings.recognitionHeading} maxLength={100} /></label><label>Connect section<input name="connectHeading" defaultValue={settings.connectHeading} maxLength={100} /></label></div>
        <div className="admin-panel-head"><div><h3>Homepage sections</h3><p>Choose which optional sections visitors see.</p></div></div>
        <div className="admin-visibility-controls">
          {[ ["showFeaturedEpisodes", "Featured episodes", settings.showFeaturedEpisodes], ["showVoicesSection", "The Voices We Amplify", settings.showVoicesSection], ["showRecognitionSection", "Recognition & Impact", settings.showRecognitionSection], ["showConnectSection", "Connect form", settings.showConnectSection] ].map(([name, label, checked]) => <label className="admin-check-row" key={String(name)}><input type="hidden" name={`${String(name)}__present`} value="yes" /><input type="checkbox" name={String(name)} defaultChecked={Boolean(checked)} /><span>{String(label)}</span></label>)}
        </div>
        <div className="admin-form-actions"><button className="button button-primary" type="submit"><Save size={15} /> Save homepage</button><Link className="button button-outline" href="/">View public homepage <ExternalLink size={15} /></Link></div>
      </form>
    </>;
  }

  function renderSettings() {
    if (!settings) return null;
    return <><div className="admin-welcome-row"><div><span className="admin-eyebrow">SITE SETTINGS</span><h2>Settings</h2><p>Update contact details and verified channel links.</p></div></div><form className="admin-panel admin-settings-form" onSubmit={saveSettings}><div className="admin-panel-head"><div><h3>Contact & channels</h3><p>Use verified information only. No domain is set yet.</p></div><ShieldCheck size={20} /></div><label>Phone / WhatsApp<input name="phone" defaultValue={settings.phone} /></label><label>Contact email<input name="email" type="email" defaultValue={settings.email} /></label><label>YouTube channel<input name="youtubeChannel" type="url" defaultValue={settings.youtubeChannel} /></label><label>Logo<span className="readonly-field">Temporary text mark · official logo pending</span></label><label>Domain<span className="readonly-field">Not confirmed</span></label><div className="admin-form-actions"><button className="button button-primary" type="submit"><Save size={15} /> Save preview settings</button></div></form></>;
  }

  function renderActiveTab() {
    switch (tab) {
      case "overview": return renderOverview();
      case "messages": return renderMessages();
      case "episodes": return renderEpisodes();
      case "guests": return renderProfiles("guest");
      case "team": return renderProfiles("team");
      case "recognition": return renderRecognition();
      case "media": return renderMedia();
      case "pages": return renderPages();
      case "settings": return renderSettings();
    }
  }

  return <main className="admin-shell">
    <aside className={`admin-sidebar${mobileSidebar ? " sidebar-open" : ""}`}>
      <div className="admin-sidebar-brand"><Link href="/" className="admin-sidebar-logo"><img src="/brand-mark.svg" alt=""/><span><strong>MY VOICE</strong><strong>IS AN ASSET TV</strong></span></Link><button className="sidebar-close" onClick={() => setMobileSidebar(false)} aria-label="Close sidebar"><X size={18} /></button></div>
      <div className="admin-sidebar-caption">WORKSPACE</div>
      <nav className="admin-sidebar-nav" aria-label="Admin sections">{tabs.map(({ key, label, icon: Icon }) => <button key={key} className={tab === key ? "active" : ""} onClick={() => changeTab(key)}><Icon size={17} /><span>{label}</span>{key === "messages" && Boolean(data?.messages.length) && <em>{data?.messages.length}</em>}</button>)}</nav>
      <div className="admin-sidebar-tip"><span><Activity size={17} /></span><strong>Your voice can move something.</strong><p>Keep making space for the stories that matter.</p></div>
      <div className="admin-sidebar-user"><span className="admin-user-avatar">{identity.name.split(/\s+/).map((part) => part[0]).slice(0,2).join("")}</span><span><strong>{identity.name}</strong><small>Administrator</small></span><button onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={16} /></button></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><button className="admin-mobile-menu" onClick={() => setMobileSidebar(true)} aria-label="Open menu"><Menu size={21} /></button><Link className="admin-topbar-home" href="/">My Voice Is an Asset TV <span>/</span> {currentTitle}</Link><div className="admin-topbar-actions"><span className="admin-preview-badge"><span /> {data?.storageMode === "neon" ? "Neon connected" : "Local memory"}</span><button className="admin-icon-action" onClick={refresh} aria-label="Refresh data"><ArrowDownUp size={17} /></button><button className="admin-user-menu" onClick={logout}><span className="admin-user-avatar small-avatar">{identity.name.split(/\s+/).map((part) => part[0]).slice(0,2).join("")}</span><ChevronDown size={14} /></button></div></header>
      <div className="admin-content">
        {error && <div className="admin-inline-error"><X size={15} />{error}<button onClick={() => setError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
        {loading && !data ? <div className="admin-loading"><span className="loading-spinner" />Loading your workspace…</div> : data ? renderActiveTab() : <div className="admin-empty large-empty"><X size={25} /><strong>Dashboard unavailable</strong><span>{error || "Refresh to try again."}</span><button className="button button-outline" onClick={refresh}>Retry</button></div>}
      </div>
    </div>
    {toast && <div className="admin-toast"><Check size={16} />{toast}</div>}
  </main>;
}

function ArrowRightIcon() { return <ArrowDown size={14} style={{ transform: "rotate(-90deg)" }} />; }

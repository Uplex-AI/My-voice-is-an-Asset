import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CSRF_COOKIE, getAdminIdentity, isHttpsBrowserContext, verifyCsrfToken } from "@/lib/auth";
import {
  deleteEpisode,
  deleteProfile,
  deleteRecognition,
  getStore,
  isDatabaseReachable,
  reorderEpisodes,
  saveEpisode,
  saveMessageStatus,
  saveProfile,
  saveRecognition,
  saveSettings,
} from "@/lib/database";
import { normalizeEpisode, type ContactMessage, type Episode, type Profile, type Recognition, type SiteSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

class AdminInputError extends Error {}

export async function GET(request: NextRequest) {
  const identity = await getAdminIdentity();
  if (!identity) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  let store: Awaited<ReturnType<typeof getStore>>;
  try {
    store = await getStore();
  } catch (error) {
    console.error("Admin data could not be loaded.", error);
    return NextResponse.json({ error: "The dashboard could not be loaded. Please try again." }, { status: 500 });
  }
  const response = NextResponse.json({
    storageMode: isDatabaseReachable() ? "neon" : "memory", analyticsAvailable: false,
    admin: { name: identity.name, email: identity.email },
    episodes: [...store.episodes].sort((a, b) => a.order - b.order),
    messages: [...store.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    guests: store.guests, team: store.team, recognition: store.recognition, settings: store.settings,
  }, { headers: { "Cache-Control": "no-store" } });
  const csrf = request.cookies.get(CSRF_COOKIE)?.value;
  if (!csrf || !/^[A-Za-z0-9_-]{43}$/.test(csrf)) {
    const secure = isHttpsBrowserContext(request);
    response.cookies.set(CSRF_COOKIE, randomBytes(32).toString("base64url"), {
      httpOnly: false, secure, sameSite: "lax", path: "/", maxAge: 3600,
    });
  }
  return response;
}

function safeYoutubeChannel(value: string): string | null {
  try {
    const parsed = new URL(value.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (parsed.protocol !== "https:" || host !== "youtube.com") return null;
    if (!/^\/(?:@[A-Za-z0-9_.-]+|channel\/[A-Za-z0-9_-]+|c\/[A-Za-z0-9_.-]+|user\/[A-Za-z0-9_.-]+)\/?$/.test(parsed.pathname)) return null;
    return parsed.toString();
  } catch { return null; }
}

function safeImageUrl(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try { const parsed = new URL(value.trim()); return parsed.protocol === "https:" ? parsed.toString() : ""; }
  catch { return ""; }
}

export async function POST(request: NextRequest) {
  const identity = await getAdminIdentity();
  if (!identity) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  if (!verifyCsrfToken(request.cookies.get(CSRF_COOKIE)?.value, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ error: "Your security token expired. Refresh the dashboard and try again." }, { status: 403 });
  }

  let input: Record<string, unknown>;
  try { input = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const store = await getStore();
  const action = String(input.action || "");
  try {
    if (action === "episode.save") {
      const data = input.episode as Partial<Episode>;
      if (!data || typeof data.youtubeUrl !== "string") throw new AdminInputError("Add a YouTube video link.");
      const existing = store.episodes.find((item) => item.id === data.id);
      let episode: Episode;
      try {
        episode = normalizeEpisode(data as Partial<Episode> & { youtubeUrl: string }, existing);
      } catch (error) {
        throw new AdminInputError(error instanceof Error ? error.message : "The episode details are invalid.");
      }
      if (existing) store.episodes = store.episodes.map((item) => item.id === existing.id ? episode : item);
      else store.episodes.push(episode);
      await saveEpisode(episode);
      return NextResponse.json({ ok: true, episode });
    }

    if (action === "episode.delete") {
      store.episodes = store.episodes.filter((item) => item.id !== String(input.id || ""));
      await deleteEpisode(String(input.id || ""));
      return NextResponse.json({ ok: true });
    }

    if (action === "episode.reorder") {
      const ids = Array.isArray(input.ids) ? input.ids.map(String) : [];
      store.episodes = ids.map((id, order) => {
        const found = store.episodes.find((item) => item.id === id);
        return found ? { ...found, order } : null;
      }).filter((item): item is Episode => Boolean(item));
      await reorderEpisodes(store.episodes.map((item) => item.id));
      return NextResponse.json({ ok: true });
    }

    if (action === "message.status") {
      const message = store.messages.find((item) => item.id === String(input.id || ""));
      const status = String(input.status || "") as ContactMessage["status"];
      if (!message) throw new AdminInputError("Message not found.");
      if (!["New", "In Progress", "Replied", "Archived"].includes(status)) throw new AdminInputError("Choose a valid message status.");
      message.status = status;
      await saveMessageStatus(message.id, status);
      return NextResponse.json({ ok: true });
    }

    if (action === "profile.save") {
      const profile = input.profile as Partial<Profile>;
      const kind = input.kind === "guest" ? "guests" : input.kind === "team" ? "team" : null;
      if (!kind || !profile || typeof profile.name !== "string" || !profile.name.trim()) throw new AdminInputError("Add a name for this profile.");
      const items = store[kind];
      const index = items.findIndex((item) => item.id === profile.id);
      const saved: Profile = { id: profile.id || crypto.randomUUID(), name: profile.name.trim(), role: String(profile.role || "").trim(), bio: String(profile.bio || "").trim(), photoUrl: safeImageUrl(profile.photoUrl) };
      if (index >= 0) items[index] = saved;
      else items.push(saved);
      await saveProfile(kind === "guests" ? "guest" : "team", saved);
      return NextResponse.json({ ok: true, profile: saved });
    }

    if (action === "profile.delete") {
      const kind = input.kind === "guest" ? "guests" : input.kind === "team" ? "team" : null;
      if (!kind) throw new AdminInputError("Choose a valid profile type.");
      const id = String(input.id || "");
      if (kind === "team" && id === "team-paul") throw new AdminInputError("The founder profile cannot be removed.");
      store[kind] = store[kind].filter((item) => item.id !== id);
      await deleteProfile(kind === "guests" ? "guest" : "team", id);
      return NextResponse.json({ ok: true });
    }

    if (action === "recognition.save") {
      const entry = input.entry as Partial<Recognition>;
      if (!entry || typeof entry.title !== "string" || !entry.title.trim()) throw new AdminInputError("Add a recognition title.");
      const saved: Recognition = { id: entry.id || crypto.randomUUID(), title: entry.title.trim(), description: String(entry.description || "").trim(), year: String(entry.year || "").trim() };
      const index = store.recognition.findIndex((item) => item.id === saved.id);
      if (index >= 0) store.recognition[index] = saved;
      else store.recognition.push(saved);
      await saveRecognition(saved);
      return NextResponse.json({ ok: true, entry: saved });
    }

    if (action === "recognition.delete") {
      store.recognition = store.recognition.filter((item) => item.id !== String(input.id || ""));
      await deleteRecognition(String(input.id || ""));
      return NextResponse.json({ ok: true });
    }

    if (action === "settings.save") {
      const next = input.settings as Partial<SiteSettings> | undefined;
      if (!next) throw new AdminInputError("No settings were provided.");
      const channel = typeof next.youtubeChannel === "string" ? safeYoutubeChannel(next.youtubeChannel) : store.settings.youtubeChannel;
      if (!channel) throw new AdminInputError("Use a valid HTTPS YouTube channel URL.");
      if (typeof next.email === "string" && next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) throw new AdminInputError("Enter a valid contact email address.");
      store.settings = {
        ...store.settings,
        heroHeadline: typeof next.heroHeadline === "string" ? next.heroHeadline.slice(0, 140) : store.settings.heroHeadline,
        heroSubtext: typeof next.heroSubtext === "string" ? next.heroSubtext.slice(0, 280) : store.settings.heroSubtext,
        socialProof: typeof next.socialProof === "string" ? next.socialProof.slice(0, 80) : store.settings.socialProof,
        heroImageUrl: next.heroImageUrl === undefined ? store.settings.heroImageUrl : safeImageUrl(next.heroImageUrl),
        heroPrimaryLabel: typeof next.heroPrimaryLabel === "string" ? next.heroPrimaryLabel.slice(0, 40) : store.settings.heroPrimaryLabel,
        heroSecondaryLabel: typeof next.heroSecondaryLabel === "string" ? next.heroSecondaryLabel.slice(0, 40) : store.settings.heroSecondaryLabel,
        featuredHeading: typeof next.featuredHeading === "string" ? next.featuredHeading.slice(0, 100) : store.settings.featuredHeading,
        voicesHeading: typeof next.voicesHeading === "string" ? next.voicesHeading.slice(0, 100) : store.settings.voicesHeading,
        recognitionHeading: typeof next.recognitionHeading === "string" ? next.recognitionHeading.slice(0, 100) : store.settings.recognitionHeading,
        connectHeading: typeof next.connectHeading === "string" ? next.connectHeading.slice(0, 100) : store.settings.connectHeading,
        showFeaturedEpisodes: typeof next.showFeaturedEpisodes === "boolean" ? next.showFeaturedEpisodes : store.settings.showFeaturedEpisodes,
        showVoicesSection: typeof next.showVoicesSection === "boolean" ? next.showVoicesSection : store.settings.showVoicesSection,
        showRecognitionSection: typeof next.showRecognitionSection === "boolean" ? next.showRecognitionSection : store.settings.showRecognitionSection,
        showConnectSection: typeof next.showConnectSection === "boolean" ? next.showConnectSection : store.settings.showConnectSection,
        phone: typeof next.phone === "string" ? next.phone.slice(0, 40) : store.settings.phone,
        email: typeof next.email === "string" ? next.email.slice(0, 140) : store.settings.email,
        youtubeChannel: channel,
      };
      await saveSettings(store.settings);
      return NextResponse.json({ ok: true, settings: store.settings });
    }

    throw new AdminInputError("That action is not available.");
  } catch (error) {
    if (error instanceof AdminInputError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Admin data update failed.", error);
    return NextResponse.json({ error: "The change could not be saved. Please try again." }, { status: 500 });
  }
}

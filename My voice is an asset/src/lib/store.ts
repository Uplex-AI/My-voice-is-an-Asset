import { EMAIL_ADDRESS, PHONE_DISPLAY, WHATSAPP_NUMBER, YOUTUBE_CHANNEL } from "./constants";

export type Episode = {
  id: string;
  title: string;
  guestName: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  description: string;
  category: string;
  featured: boolean;
  status: "draft" | "published";
  order: number;
};

export type MessageStatus = "New" | "In Progress" | "Replied" | "Archived";
export type ContactMessage = { id: string; fullName: string; email: string; phone: string; reason: string; message: string; createdAt: string; status: MessageStatus };
export type Profile = { id: string; name: string; role: string; bio: string; photoUrl: string };
export type Recognition = { id: string; title: string; description: string; year: string };

export type SiteSettings = {
  heroHeadline: string;
  heroSubtext: string;
  socialProof: string;
  heroImageUrl: string;
  heroPrimaryLabel: string;
  heroSecondaryLabel: string;
  featuredHeading: string;
  voicesHeading: string;
  recognitionHeading: string;
  connectHeading: string;
  showFeaturedEpisodes: boolean;
  showVoicesSection: boolean;
  showRecognitionSection: boolean;
  showConnectSection: boolean;
  phone: string;
  email: string;
  youtubeChannel: string;
};

export type PreviewStore = { episodes: Episode[]; messages: ContactMessage[]; guests: Profile[]; team: Profile[]; recognition: Recognition[]; settings: SiteSettings };

const videoOne = "https://youtu.be/lKMY66mPNow?si=LwzLmPLrz0DsMLgp";
const videoTwo = "https://youtu.be/AzUWRWZrOVQ?si=rRkF-52i9rH36pRt";

export function createInitialStore(): PreviewStore {
  return {
    episodes: [
      { id: "episode-lkmy66mPNow", title: "", guestName: "", youtubeUrl: videoOne, thumbnailUrl: "https://img.youtube.com/vi/lKMY66mPNow/hqdefault.jpg", description: "", category: "", featured: false, status: "draft", order: 0 },
      { id: "episode-AzUWRWZrOVQ", title: "", guestName: "", youtubeUrl: videoTwo, thumbnailUrl: "https://img.youtube.com/vi/AzUWRWZrOVQ/hqdefault.jpg", description: "", category: "", featured: false, status: "draft", order: 1 },
    ],
    messages: [],
    guests: [
      { id: "guest-mwiza-banda", name: "Mwiza Banda", role: "", bio: "", photoUrl: "" },
      { id: "guest-monica-zm", name: "Monica ZM", role: "", bio: "", photoUrl: "" },
      { id: "guest-shanga-love", name: "Shanga Love", role: "", bio: "", photoUrl: "" },
    ],
    team: [
      { id: "team-paul", name: "Paul Chilufya Mwape", role: "Founder & Host", bio: "From Mumbwa, Zambia. A third-year Law student at the National Institute of Public Administration (NIPA), passionate about content and helping people.", photoUrl: "" },
      { id: "team-two", name: "", role: "Team member", bio: "", photoUrl: "" },
      { id: "team-three", name: "", role: "Team member", bio: "", photoUrl: "" },
    ],
    recognition: [],
    settings: {
      heroHeadline: "Where Voices Find Purpose and Stories Create Impact.",
      heroSubtext: "A platform amplifying the voices, stories and ideas of young people who are ready to make a difference.",
      socialProof: "About 8.3M views on Facebook",
      heroImageUrl: "",
      heroPrimaryLabel: "Explore Episodes",
      heroSecondaryLabel: "Be a Guest",
      featuredHeading: "Must-watch conversations.",
      voicesHeading: "Every story has a place here.",
      recognitionHeading: "Growing with purpose.",
      connectHeading: "Have a story to share?",
      showFeaturedEpisodes: true,
      showVoicesSection: true,
      showRecognitionSection: true,
      showConnectSection: true,
      phone: PHONE_DISPLAY,
      email: EMAIL_ADDRESS,
      youtubeChannel: YOUTUBE_CHANNEL,
    },
  };
}

type GlobalWithPreview = typeof globalThis & { __myVoicePreviewStore?: PreviewStore };
const globalStore = globalThis as GlobalWithPreview;

export function getPreviewStore(): PreviewStore {
  if (!globalStore.__myVoicePreviewStore) globalStore.__myVoicePreviewStore = createInitialStore();
  return globalStore.__myVoicePreviewStore;
}

export function getYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      const match = parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/);
      return match?.[1] ?? null;
    }
  } catch { return null; }
  return null;
}

export function isValidYouTubeUrl(url: string): boolean {
  const id = getYouTubeId(url);
  return Boolean(id && /^[A-Za-z0-9_-]{11}$/.test(id));
}

function safeHttpsUrl(value: string, fallback = ""): string {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.toString() : fallback;
  } catch { return fallback; }
}

export function normalizeEpisode(input: Partial<Episode> & { youtubeUrl: string }, existing?: Episode): Episode {
  const youtubeUrl = input.youtubeUrl.trim();
  const idFromUrl = getYouTubeId(youtubeUrl);
  if (!idFromUrl) throw new Error("Enter a valid YouTube video link.");
  const status = input.status === "published" ? "published" : "draft";
  const title = (input.title ?? existing?.title ?? "").trim();
  if (status === "published" && !title) throw new Error("Add an episode title before publishing.");
  const thumbnail = input.thumbnailUrl?.trim() || existing?.thumbnailUrl || `https://img.youtube.com/vi/${idFromUrl}/hqdefault.jpg`;
  return {
    id: existing?.id ?? input.id ?? crypto.randomUUID(), title,
    guestName: (input.guestName ?? existing?.guestName ?? "").trim(), youtubeUrl,
    thumbnailUrl: safeHttpsUrl(thumbnail, `https://img.youtube.com/vi/${idFromUrl}/hqdefault.jpg`),
    description: (input.description ?? existing?.description ?? "").trim(),
    category: (input.category ?? existing?.category ?? "").trim(),
    featured: Boolean(input.featured ?? existing?.featured), status,
    order: Number.isFinite(input.order) ? Number(input.order) : existing?.order ?? getPreviewStore().episodes.length,
  };
}

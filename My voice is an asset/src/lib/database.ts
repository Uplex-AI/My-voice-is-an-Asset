import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { neon, neonConfig, type NeonQueryFunction } from "@neondatabase/serverless";
import { readRuntimeEnv } from "./runtime-env";
import {
  getPreviewStore,
  type ContactMessage,
  type Episode,
  type MessageStatus,
  type PreviewStore,
  type Profile,
  type Recognition,
  type SiteSettings,
} from "./store";

// The HTTP driver uses fetch, which is what Cloudflare Workers provide.
neonConfig.poolQueryViaFetch = true;

export type PublicSite = Omit<PreviewStore, "messages">;
const PUBLIC_SITE_TAG = "public-site";

function withoutMessages(store: PreviewStore): PublicSite {
  return {
    settings: store.settings,
    episodes: store.episodes,
    guests: store.guests,
    team: store.team,
    recognition: store.recognition,
  };
}

function invalidatePublicSite() {
  try {
    revalidateTag(PUBLIC_SITE_TAG, "max");
  } catch (error) {
    console.error("Public site cache invalidation failed.", error);
  }
}

type DatabaseClient = NeonQueryFunction<false, false>;

let databaseReachable = false;

export function isDatabaseReachable(): boolean {
  return databaseReachable;
}

export function getDatabase(): DatabaseClient | null {
  const url = readRuntimeEnv("DATABASE_URL");
  if (!url) return null;
  try {
    // A new HTTP client per call avoids reusing a request-scoped fetch across Workers invocations.
    return neon<false, false>(url);
  } catch (error) {
    console.error("Neon client could not be created; continuing without a database.", error);
    return null;
  }
}

export async function getStore(): Promise<PreviewStore> {
  const sql = getDatabase();
  if (!sql) {
    databaseReachable = false;
    return getPreviewStore();
  }

  try {
  const [row] = await sql`
    SELECT
      COALESCE((SELECT json_agg(json_build_object(
        'id', id, 'title', title, 'guestName', guest_name, 'youtubeUrl', youtube_url,
        'thumbnailUrl', thumbnail_url, 'description', description, 'category', category,
        'featured', featured, 'status', status, 'order', sort_order
      ) ORDER BY sort_order) FROM episodes), '[]'::json) AS episodes,
      COALESCE((SELECT json_agg(json_build_object(
        'id', id, 'fullName', full_name, 'email', email, 'phone', phone,
        'reason', reason, 'message', message, 'createdAt', created_at, 'status', status
      ) ORDER BY created_at DESC) FROM contact_messages), '[]'::json) AS messages,
      COALESCE((SELECT json_agg(json_build_object(
        'id', id, 'name', name, 'role', role, 'bio', bio, 'photoUrl', photo_url
      ) ORDER BY name) FROM profiles WHERE kind = 'guest'), '[]'::json) AS guests,
      COALESCE((SELECT json_agg(json_build_object(
        'id', id, 'name', name, 'role', role, 'bio', bio, 'photoUrl', photo_url
      ) ORDER BY id) FROM profiles WHERE kind = 'team'), '[]'::json) AS team,
      COALESCE((SELECT json_agg(json_build_object(
        'id', id, 'title', title, 'description', description, 'year', year
      ) ORDER BY year DESC, title) FROM recognition), '[]'::json) AS recognition,
      (SELECT data FROM site_settings WHERE id = 1) AS settings
  `;

  if (!row?.settings) {
    throw new Error("Neon tables are not set up yet. Run `pnpm db:setup` and try again.");
  }

  databaseReachable = true;
  return {
    episodes: row.episodes as Episode[],
    messages: row.messages as ContactMessage[],
    guests: row.guests as Profile[],
    team: row.team as Profile[],
    recognition: row.recognition as Recognition[],
    settings: row.settings as SiteSettings,
  };
  } catch (error) {
    console.error("Neon store read failed; using local preview data.", error);
    databaseReachable = false;
    return getPreviewStore();
  }
}

async function loadPublicSite(): Promise<PublicSite> {
  const sql = getDatabase();
  if (!sql) {
    databaseReachable = false;
    return withoutMessages(getPreviewStore());
  }

  try {
    const [row] = await sql`
      SELECT
        COALESCE((SELECT json_agg(json_build_object(
          'id', id, 'title', title, 'guestName', guest_name, 'youtubeUrl', youtube_url,
          'thumbnailUrl', thumbnail_url, 'description', description, 'category', category,
          'featured', featured, 'status', status, 'order', sort_order
        ) ORDER BY sort_order) FROM episodes), '[]'::json) AS episodes,
        COALESCE((SELECT json_agg(json_build_object(
          'id', id, 'name', name, 'role', role, 'bio', bio, 'photoUrl', photo_url
        ) ORDER BY name) FROM profiles WHERE kind = 'guest'), '[]'::json) AS guests,
        COALESCE((SELECT json_agg(json_build_object(
          'id', id, 'name', name, 'role', role, 'bio', bio, 'photoUrl', photo_url
        ) ORDER BY id) FROM profiles WHERE kind = 'team'), '[]'::json) AS team,
        COALESCE((SELECT json_agg(json_build_object(
          'id', id, 'title', title, 'description', description, 'year', year
        ) ORDER BY year DESC, title) FROM recognition), '[]'::json) AS recognition,
        (SELECT data FROM site_settings WHERE id = 1) AS settings
    `;

    if (!row?.settings) {
      throw new Error("Neon tables are not set up yet. Run `pnpm db:setup` and try again.");
    }

    databaseReachable = true;
    return {
      episodes: row.episodes as Episode[],
      guests: row.guests as Profile[],
      team: row.team as Profile[],
      recognition: row.recognition as Recognition[],
      settings: row.settings as SiteSettings,
    };
  } catch (error) {
    console.error("Neon public site read failed; using local preview data.", error);
    databaseReachable = false;
    return withoutMessages(getPreviewStore());
  }
}

const readCachedPublicSite = unstable_cache(loadPublicSite, [PUBLIC_SITE_TAG], {
  tags: [PUBLIC_SITE_TAG],
  revalidate: 60,
});

export async function getPublicSite(): Promise<PublicSite> {
  try {
    return await readCachedPublicSite();
  } catch (error) {
    console.error("Public site cache unavailable; reading the database directly.", error);
    try {
      return await loadPublicSite();
    } catch (inner) {
      console.error("Public site read failed; using local preview data.", inner);
      return withoutMessages(getPreviewStore());
    }
  }
}

export async function saveEpisode(episode: Episode): Promise<void> {
  const sql = getDatabase();
  if (!sql) return;
  await sql`
    INSERT INTO episodes (id, title, guest_name, youtube_url, thumbnail_url, description, category, featured, status, sort_order)
    VALUES (${episode.id}, ${episode.title}, ${episode.guestName}, ${episode.youtubeUrl}, ${episode.thumbnailUrl},
      ${episode.description}, ${episode.category}, ${episode.featured}, ${episode.status}, ${episode.order})
    ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, guest_name = EXCLUDED.guest_name,
      youtube_url = EXCLUDED.youtube_url, thumbnail_url = EXCLUDED.thumbnail_url,
      description = EXCLUDED.description, category = EXCLUDED.category, featured = EXCLUDED.featured,
      status = EXCLUDED.status, sort_order = EXCLUDED.sort_order
  `;
  invalidatePublicSite();
}

export async function deleteEpisode(id: string): Promise<void> {
  const sql = getDatabase();
  if (sql) await sql`DELETE FROM episodes WHERE id = ${id}`;
  invalidatePublicSite();
}

export async function reorderEpisodes(ids: string[]): Promise<void> {
  const sql = getDatabase();
  if (!sql) return;
  for (const [order, id] of ids.entries()) {
    await sql`UPDATE episodes SET sort_order = ${order} WHERE id = ${id}`;
  }
  invalidatePublicSite();
}

export async function saveMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const sql = getDatabase();
  if (sql) await sql`UPDATE contact_messages SET status = ${status} WHERE id = ${id}`;
}

export async function saveProfile(kind: "guest" | "team", profile: Profile): Promise<void> {
  const sql = getDatabase();
  if (!sql) return;
  await sql`
    INSERT INTO profiles (id, kind, name, role, bio, photo_url)
    VALUES (${profile.id}, ${kind}, ${profile.name}, ${profile.role}, ${profile.bio}, ${profile.photoUrl})
    ON CONFLICT (id) DO UPDATE SET kind = EXCLUDED.kind, name = EXCLUDED.name,
      role = EXCLUDED.role, bio = EXCLUDED.bio, photo_url = EXCLUDED.photo_url
  `;
  invalidatePublicSite();
}

export async function deleteProfile(kind: "guest" | "team", id: string): Promise<void> {
  const sql = getDatabase();
  if (sql) await sql`DELETE FROM profiles WHERE kind = ${kind} AND id = ${id}`;
  invalidatePublicSite();
}

export async function saveRecognition(entry: Recognition): Promise<void> {
  const sql = getDatabase();
  if (!sql) return;
  await sql`
    INSERT INTO recognition (id, title, description, year)
    VALUES (${entry.id}, ${entry.title}, ${entry.description}, ${entry.year})
    ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title,
      description = EXCLUDED.description, year = EXCLUDED.year
  `;
  invalidatePublicSite();
}

export async function deleteRecognition(id: string): Promise<void> {
  const sql = getDatabase();
  if (sql) await sql`DELETE FROM recognition WHERE id = ${id}`;
  invalidatePublicSite();
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const sql = getDatabase();
  if (sql) await sql`UPDATE site_settings SET data = ${JSON.stringify(settings)}::jsonb WHERE id = 1`;
  invalidatePublicSite();
}

export async function saveContactMessage(message: ContactMessage): Promise<void> {
  const sql = getDatabase();
  if (!sql) {
    getPreviewStore().messages.unshift(message);
    return;
  }
  await sql`
    INSERT INTO contact_messages (id, full_name, email, phone, reason, message, created_at, status)
    VALUES (${message.id}, ${message.fullName}, ${message.email}, ${message.phone}, ${message.reason},
      ${message.message}, ${message.createdAt}, ${message.status})
  `;
}

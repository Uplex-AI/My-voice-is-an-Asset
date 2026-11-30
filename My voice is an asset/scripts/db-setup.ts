import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";
import { createInitialStore } from "../src/lib/store";

async function setupDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing. Add your Neon connection string to .env.local first.");
  }

  const sql = neon(connectionString);
  const migration = await readFile(resolve("migrations/001_initial.sql"), "utf8");
  for (const statement of migration.split(";").map((part) => part.trim()).filter(Boolean)) {
    await sql.query(statement, []);
  }

  const initial = createInitialStore();
  for (const episode of initial.episodes) {
    await sql`
      INSERT INTO episodes (id, title, guest_name, youtube_url, thumbnail_url, description, category, featured, status, sort_order)
      VALUES (${episode.id}, ${episode.title}, ${episode.guestName}, ${episode.youtubeUrl}, ${episode.thumbnailUrl},
        ${episode.description}, ${episode.category}, ${episode.featured}, ${episode.status}, ${episode.order})
      ON CONFLICT (id) DO NOTHING
    `;
  }
  for (const [kind, profiles] of [["guest", initial.guests], ["team", initial.team]] as const) {
    for (const profile of profiles) {
      await sql`
        INSERT INTO profiles (id, kind, name, role, bio, photo_url)
        VALUES (${profile.id}, ${kind}, ${profile.name}, ${profile.role}, ${profile.bio}, ${profile.photoUrl})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }
  await sql`INSERT INTO site_settings (id, data) VALUES (1, ${JSON.stringify(initial.settings)}::jsonb) ON CONFLICT (id) DO NOTHING`;

  console.log("Neon tables are ready. Existing content was left unchanged.");
}

setupDatabase().catch((error: unknown) => {
  console.error("Neon database setup failed.", error);
  process.exitCode = 1;
});

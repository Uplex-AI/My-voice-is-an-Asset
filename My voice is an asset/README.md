# My Voice Is an Asset TV

## Run locally

Requires Node.js 20.9 or newer and Corepack (included with Node.js).

```sh
corepack pnpm install
```

If `.env.local` does not already exist, create it from the example:

```sh
cp .env.example .env.local
```

Edit `.env.local`:

- `DATABASE_URL`: the **pooled** Neon connection string, kept server-side.
- `ADMIN_EMAIL`: the email address allowed into `/admin`.
- `ADMIN_PASSWORD`: a strong admin password.
- `SESSION_SECRET`: a random secret of at least 32 characters. Generate one with `openssl rand -base64 32`.

Then initialize the database and start the app:

```sh
corepack pnpm db:setup
corepack pnpm dev
```

Open `http://localhost:3000`. Sign in to the dashboard at `/admin`.

If `DATABASE_URL` is blank, the public site still runs in local preview mode, but edits and contact messages are temporary and reset when the server restarts.

To pull the linked Neon branch's environment into `.env.local`, use `neon env pull` after linking the project with the Neon CLI. Never commit `.env.local`.

## Deploy to Cloudflare Workers

Add these Worker secrets in the Cloudflare dashboard (`wrangler secret put` or the dashboard): `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`. Use the pooled Neon connection string. Do not put secrets in `wrangler.jsonc`. Run the schema setup once against the Neon production database, then deploy:

```sh
corepack pnpm db:setup
corepack pnpm deploy
```

For a local test using Cloudflare's Workers runtime, copy `.dev.vars.example` to `.dev.vars`, put the same values there, and run `corepack pnpm preview`. `corepack pnpm dev` uses `.env.local` and the normal Next.js development server.

The app uses Neon's serverless HTTP driver, which works in both Next.js local development and Cloudflare Workers. Database tables are defined in `migrations/001_initial.sql`; rerunning `pnpm db:setup` leaves existing records unchanged.

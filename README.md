# My Voice Is an Asset TV

Public site and admin for the platform.

## Run locally

```sh
cd "My voice is an asset"
cp .env.example .env.local
pnpm install
pnpm run db:setup
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin is at `/admin`.

Put `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in `.env.local`. Do not commit that file. Copy the placeholders from `.env.example`.

## Deploy to Cloudflare Workers

From `My voice is an asset/`:

```sh
cd "My voice is an asset"
pnpm install
pnpm run build:cf
npx wrangler deploy --dry-run
pnpm run deploy:cf
```

`build:cf` runs `opennextjs-cloudflare build` (Next.js build, then the OpenNext Worker bundle). `deploy:cf` builds again and runs `opennextjs-cloudflare deploy`. Preview the Worker locally with `pnpm run preview:cf`. Install from `pnpm-lock.yaml`; that lockfile includes `@opennextjs/cloudflare` and `wrangler`.

Set these as Worker secrets or dashboard runtime variables (and as Workers Builds variables if the build should read the database):

- `DATABASE_URL` — Neon connection string. When it is unset, public pages render from local preview content and contact/admin writes stay in memory.
- `ADMIN_EMAIL` — admin sign-in address
- `ADMIN_PASSWORD` — admin sign-in password
- `SESSION_SECRET` — at least 32 random characters

Do not put those values in `wrangler.jsonc` or in git.

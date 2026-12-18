# My Voice Is an Asset TV

Public site and admin for the platform.

## Run locally

```sh
cd "My voice is an asset"
cp .env.example .env.local
npm install
npm run db:setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin is at `/admin`.

Put `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in `.env.local`. Do not commit that file. Copy the placeholders from `.env.example`.

## Deploy to Cloudflare Workers

The app in `My voice is an asset/` deploys with `@opennextjs/cloudflare` to the Worker `myvoice-uplex`. Install dependencies from the repository root so the workspace lockfile is used.

```sh
cd "My voice is an asset"
npm run build:cf
npx wrangler deploy --dry-run
npm run deploy:cf
```

`build:cf` runs `opennextjs-cloudflare build`. `deploy:cf` builds again, then runs `opennextjs-cloudflare deploy`. Preview the Workers runtime locally with `npm run preview:cf`.

Set these as Worker secrets for runtime, and as Workers Builds variables when a build needs them:

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon connection string. When it is unset, public pages render from preview content and contact messages stay in memory for that isolate. |
| `ADMIN_EMAIL` | Email allowed to sign in at `/admin`. |
| `ADMIN_PASSWORD` | Password for that admin email. |
| `SESSION_SECRET` | HMAC secret for the admin session cookie. At least 32 characters. |

```sh
npx wrangler secret put DATABASE_URL
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
```

Do not put real values in the repository or in `wrangler.jsonc`. `.env.example` and `.dev.vars.example` contain placeholders only.

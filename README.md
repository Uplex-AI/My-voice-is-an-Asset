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

Put `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in `.env.local`. Do not commit that file.

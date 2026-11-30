# My Voice Is an Asset TV — Implementation Plan

## Approved scope and temporary staging change

Build the actual responsive public website and a secure admin dashboard for My Voice Is an Asset TV, a youth-focused podcast, media and empowerment platform founded and hosted by Paul Chilufya Mwape. Follow the approved Notion project hub and supplied homepage/dashboard visual references. Keep the owner's requirements: blue/white brand; no YouTube players embedded on-site; each episode card opens its exact YouTube video; channel links point to the official channel; email notifications/autoresponders are deferred.

The owner has said Neon is currently unavailable and asked to proceed without it for now. Therefore this stage is a Preview/demo implementation only: no Neon credentials will be requested, no alternate database will be substituted, and no persistent database will be configured. A clearly separated in-memory repository will support the Preview interactions while the server is running. The UI must visibly identify temporary edits and message submissions as non-persistent; they reset when the server restarts. Dashboard analytics must show an honest unavailable/Preview-only state instead of presenting invented or production visitor counts. The repository/data interface will be structured so Neon/Postgres can be added later without replacing the public UI.

## Product and implementation approach

- Use a custom Next.js App Router application with TypeScript, React, and responsive CSS. The initialized project uses the flexible template; the website uses server-rendered public pages, server-side admin route handlers, and client-side dashboard interactions.
- Keep a typed data boundary in `src/lib/store.ts` with a process-memory Preview adapter for content, episodes, guest/team records, and messages. Do not claim durable storage. Later, replace/adapt the repository with Drizzle ORM/PostgreSQL for Neon when the owner confirms Neon is available and supplies a connection string through protected input. Do not use the platform-managed MySQL database or another database in this stage.
- Implement Manus OAuth for admin sign-in, validate the HS256 project session and its app/expiry claims, resolve the identity through the Manus user API, and authorize the admin email. The known Paul email is `paulcmwape12@gmail.com`; additional team-user access requires an `ADMIN_EMAILS` allowlist because the other two team identities are not supplied. Do not expose admin or message data to public visitors.
- Keep public pages server-rendered with meaningful initial HTML and page-specific metadata. Public pages read published content; admin routes read/write through protected server actions/handlers.
- For this Preview stage, image library items can reference managed image assets and locally bundled static art. Do not advertise a durable app-managed upload library until persistent metadata is available. Keep the official logo replaceable; use a temporary text-based mark until it is supplied.
- Maintain clear pending/empty states for missing content. The two provided YouTube links are drafts; titles/guests must be confirmed or entered before publishing.

## Public website

Routes: `/`, `/about`, `/episodes`, `/guests`, `/team`, `/recognition`, and `/connect`. Provide responsive navigation/footer and working internal links. The homepage uses the approved hero headline exactly: **“Where Voices Find Purpose and Stories Create Impact.”** Keep it to two or three lines at a modest responsive size. Supporting line: “A platform amplifying the voices, stories and ideas of young people who are ready to make a difference.” Include Explore Episodes, Be a Guest, “Hosted by Paul Chilufya Mwape,” and editable “About 8.3M views on Facebook” social proof as supplied by the owner. Remove the unwanted background lettering from the hero image. Label the header CTA “Connect” and link it to the Connect page. Place “Speak · Inspire · Impact” away from the top wordmark, such as in the footer.

Follow the references' visual flow: dramatic navy/blue podcast-studio hero, white and pale-blue content sections, cobalt accents, large readable typography, original editorial photography, audio-wave motifs, and generous spacing. Include Listen • Discover • Connect • Grow; Featured Episodes; Meet the Founder & Host; The Voices We Amplify; Recognition & Impact; Connect; and footer. Show the supplied YouTube thumbnails as clickable video previews linking to their exact videos, but do not invent titles or guest associations; their episode records remain drafts until confirmed. Use tasteful scroll-triggered reveals and hover color/scale feedback that respect reduced-motion preferences.

The About page describes the platform as podcast/media, youth empowerment/advocacy, expression/visibility, and a growing community. Keep the founder biography to confirmed details: Paul is from Mumbwa, Zambia; a third-year Law student at NIPA; passionate about content and helping people. Our Guests may list Mwiza Banda, Monica ZM, and Shanga Love by name only until details/photos are verified. The Team page has three editable profiles, with Paul as Founder & Host and two unfilled profiles until supplied. Recognition remains empty or unpublished until awards/milestones are verified.

The Connect form contains Full Name, Email Address, Phone, Reason for Contact, and Message. Reasons: Guest Appearance, Collaboration, Share My Story, Partnership, General Enquiry, and Other. During Preview only, submissions can be held in memory for demonstration and the form must clearly say they will not be retained after a server restart. Do not promise that an enquiry is safely stored until persistent storage is connected. Do not send email notifications or automatic email replies. Display +260 779 443 025 / WhatsApp and paulcmwape12@gmail.com as supplied project details. Channel links point to https://www.youtube.com/@MYVOICEISANASSETTV.

## Episodes and YouTube behavior

Episode records contain title, guest name, YouTube video URL, thumbnail, optional short description/category, featured state, publication state, and sort order. The admin can add, edit, publish, unpublish, reorder, and delete records with confirmation for destructive actions. A YouTube URL may suggest title/thumbnail metadata where available, but the admin reviews and confirms it. Public cards show saved thumbnails and concise episode information; clicking the thumbnail/card opens that exact saved YouTube URL in a new tab. Never embed a YouTube player or play the video on-site. Show up to five featured cards on the homepage. “See More,” “View All Episodes,” and Subscribe link to https://www.youtube.com/@MYVOICEISANASSETTV. Seed the two supplied links as drafts until titles and guest associations are confirmed:

- https://youtu.be/lKMY66mPNow?si=LwzLmPLrz0DsMLgp
- https://youtu.be/AzUWRWZrOVQ?si=rRkF-52i9rH36pRt

## Admin dashboard

Build a private, straightforward dashboard for the host/team, with persistent navigation and clear Add, Edit, Save, Preview, and Delete actions, helpful empty/success/error states, and destructive-action confirmation. Areas: Overview, Messages, Episodes, Guests, Team, Recognition, Media Library, Homepage/Pages Editor, and Settings. All changes in the current stage are Preview-only in-memory changes and the dashboard must display that limitation. Overview metrics show “Preview-only / persistent analytics unavailable” rather than fabricated figures. Messages support search/filter and New, In Progress, Replied, and Archived statuses while the Preview process runs. The editor manages short headings/text, imagery, buttons, and section visibility without code for the active Preview session. Settings manage logo, contact details, and verified social links. Email automation is deliberately excluded until the owner decides.

## Design system

- **Design Movement:** contemporary broadcast editorial based on the supplied bold blue podcast homepage and clean dashboard references.
- **Core Principles:** human-centered storytelling; confident but welcoming contrast; concise and scannable content; administration simple enough for non-technical editors.
- **Color Philosophy:** deep navy conveys trust and broadcast focus, bright cobalt/electric blue signals action and opportunity, white/light blue keep the experience open and youth-friendly. Primary signature color: cobalt blue (approximately `#1769E8`), with navy (`#061A3A`) and white.
- **Layout Paradigm:** cinematic dark studio hero and light editorial sections; asymmetrical image/text pairings; horizontal feature/episode strips; dashboard with compact persistent navigation and clear work surfaces.
- **Signature Elements:** microphone/sound-wave brand motif; curved/soft blue section transitions; cobalt pill/button accents.
- **Interaction Philosophy:** purposeful links and clear state; episode cards navigate out to the exact video rather than embed playback; admin actions reveal clear success/error states and Preview persistence notices.
- **Animation:** subtle scroll reveals, short fades/slides, small hover/lift details; avoid parallax/distraction; reduce motion when `prefers-reduced-motion` is set.
- **Typography System:** Manrope (headlines) paired with Inter (body/UI), with strong headline hierarchy, concise paragraph widths, and readable responsive sizing.
- **Brand Essence:** a youth-led media platform helping emerging voices share stories and create impact; confident, welcoming, thoughtful.
- **Brand Voice:** short, purposeful, human headlines and direct calls to action. Examples: “Where Voices Find Purpose and Stories Create Impact.” / “Have a story to share? Let’s connect.”
- **Wordmark & Logo:** temporary small microphone/sound-wave emblem with the exact text “My Voice Is an Asset TV”; replace it with the owner's official logo when supplied.
- **Brand Colors:** blue and white with navy for contrast; cobalt blue is the ownable action accent.

## Project structure

- `src/app/` — public and admin App Router pages, metadata, and protected API handlers.
- `src/components/` — shared navigation/footer, contact and episode cards, animations, admin login, and dashboard UI.
- `src/lib/auth.ts` — Manus OAuth identity lookup, project-session validation, admin allowlist, and protected-route helper.
- `src/lib/store.ts` — types, YouTube URL normalization, and process-memory Preview data adapter; a Neon adapter can be added later.
- `public/` — synchronized route manifest, temporary brand mark, and public static assets.

## Delivery constraints and unresolved inputs

The official logo, Neon availability/connection, final team-member names/roles, approved founder/guest portraits and bios, exact titles/guest associations for the two supplied videos, awards/milestones, verified social profile URLs, confirmed current follower count, and domain remain outstanding. Keep these replaceable/unpublished. Do not request Neon credentials until the owner says it is available; do not ask for credentials in chat. Email routing/automation is postponed by explicit owner decision. Preview-only edits and contact submissions are not persistent; full data persistence and database-backed analytics will be a later scope after Neon is available.

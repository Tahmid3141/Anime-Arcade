# Anime Arcade 2.0 — Video Editor & AI-Assisted Creator Portfolio

Next.js 16 App Router · React 19 · strict TypeScript · Neon Postgres · Drizzle · Better Auth · Upstash Redis · Vercel Blob · Resend · Vercel Schedules.

## What is implemented

- Cinematic public portfolio with dark obsidian, editorial-light and high-contrast themes.
- YouTube-nocookie hero theater with automatic fallback to the highest-viewed Shorts edit until a dedicated showreel is configured.
- Verified user-supplied top-five Shorts and top-five horizontal catalog, format/tool filters and project breakdown routes.
- Tool workflow, service cards, booking form, inline validation and project-type prefill.
- Better Auth credentials login, protected `/admin` route with synchronous cookie check in `proxy.ts` and authoritative server-side role verification.
- Admin settings, project create/edit/publish/reorder, direct Vercel Blob thumbnail upload, inquiry status management and Resend replies.
- Neon analytics events, Upstash live presence and duplicate-submit protection, Resend inquiry confirmations/admin notices, low-cardinality Vercel custom metrics.
- A Vercel Schedule for daily analytics rollup and YouTube view metadata refresh.

## Important accuracy choices

The project catalog's video titles, YouTube URLs, supplied view snapshots and horizontal durations come from the provided build brief. Project-level `toolsUsed` arrays intentionally start empty, and detailed editing notes are marked as unverified. Add confirmed per-project credits/notes inside Studio rather than publishing assumptions. Testimonials were not seeded because none were supplied. The actual contact email, WhatsApp number and Discord handle were not supplied; add them under Studio settings before launch.

The current Blob upload flow is for public portfolio thumbnails only. Private client brief attachments and before/after comparison galleries are not enabled in this build. Do not upload confidential client files to the public thumbnail store; add a separately provisioned Private Blob store and inquiry-scoped read authorization before enabling client attachments.

## 1. Connect and provision Vercel services

The workspace this project was generated in did not include your existing repository, a Vercel-linked project, Vercel CLI, or authenticated Vercel account. Run these commands in the target repository after connecting your project:

```bash
vercel link
vercel integration add neon
vercel integration add upstash
vercel storage create --type blob
vercel integration discover --category messaging
# Choose/provision Resend from the messaging integrations shown above.
vercel env pull .env.local --yes
```

Use the integration setup output as the source of truth for the environment variable names. The app expects the values listed in `.env.example`. Vercel's current integration command can provision a Marketplace resource and connect it to the linked project; it cannot be completed from this disconnected workspace.

## 2. Install and configure locally

Use Node.js 22, 24 or 26 LTS and npm:

```bash
cp .env.example .env.local
npm install
```

Fill in the service variables in `.env.local`. Generate an auth secret with:

```bash
openssl rand -base64 32
```

Set `BETTER_AUTH_URL=http://localhost:3000` for local development. Set `CONTACT_FROM_EMAIL` to a verified sender/domain in Resend, `ADMIN_NOTIFY_EMAIL` to the inbox that should receive leads, and add the actual public contact details in either environment variables or Studio settings.

## 3. Database migration and seed

```bash
npm run db:migrate
npm run db:seed
```

The hand-authored initial SQL migration and journal are in `drizzle/0000_initial.sql` and `drizzle/meta/_journal.json`. Review the SQL against `src/db/schema.ts` before applying it to production. For subsequent schema changes, generate and review a new migration in a dedicated branch. `db:seed` is idempotent for the unique project slugs, tool names and settings row.

## 4. Create the first admin account

Use a one-time bootstrap only on a trusted local machine. Add `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters) and optionally `ADMIN_NAME` to `.env.local`. Temporarily set `DISABLE_PUBLIC_SIGNUP=false`, then run:

```bash
npm run admin:create
```

Immediately restore `DISABLE_PUBLIC_SIGNUP=true` and keep it true for Preview and Production. The public site has no sign-up page. The bootstrap command creates the Better Auth credential account, then elevates its role to `admin` in Neon.

## 5. Run and verify

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
```

`DATABASE_URL`, Better Auth, Upstash, Blob and Resend must be provisioned/configured for their respective routes. The public page reads the published catalog from Neon. Booking submission intentionally fails closed if the required database or Redis duplicate guard is unavailable; it does not store leads in an in-memory fallback.

## 6. Deploy

```bash
vercel env pull .env.local --yes
vercel deploy
vercel deploy --prod
```

Confirm the project is set to Node.js 22+ / Fluid Compute and verify `BETTER_AUTH_URL` matches the production domain. Configure a verified Resend sender, add a YouTube Data API key for scheduled view refresh, and confirm the `dailyPortfolioRefresh` Vercel Schedule is enabled after deployment.

## Environment variables

See `.env.example`. Essential services: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `ADMIN_NOTIFY_EMAIL`. For scheduled YouTube metadata refresh, set `YOUTUBE_DATA_API_KEY`.

## Security notes

- Route handlers use Node.js runtime; no Edge runtime is declared.
- `proxy.ts` only checks the Better Auth session cookie. Every admin page/API checks the actual session and `role === "admin"` server-side.
- No credentials or contact placeholders are hardcoded as real addresses.
- Booking input uses Zod validation, a Redis sliding-window limit and a 10-minute duplicate guard. Duplicate reservation is released if the database write fails.
- YouTube embeds use `youtube-nocookie.com`; external links use `rel="noreferrer"`.
- The admin requires strong passwords and public sign-up stays disabled outside first-admin bootstrap.

## Design system provenance

`DESIGN.md` and `src/app/admin/admin-design.md` are authored design-system references based on the supplied dark cinema palette and admin requirements. The requested `ui-ux-pro-max` skill was not available in the build environment, so its `search.py` workflow could not be executed.

## Accessibility and responsive layout

The UI includes visible form labels, inline validation, semantic landmarks, keyboard-operated video dialogs, focus-visible styles, high-contrast theme support, reduced-motion handling and responsive breakpoints for mobile/tablet/desktop. Validate the deployed UI at 375px, 768px, 1024px and 1440px before launch; automated browser-based WCAG review has not been run in this disconnected environment.

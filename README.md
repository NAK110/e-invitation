# E-invitation

A web invitation for one event. Guests open an animated envelope, read the date, agenda, venue and dress code, and tell the host whether they are coming. The host signs in to see the headcount and download the responses as a CSV file.

The demo shows a fictional party for a made-up company. To try the host view, open `/host` and sign in with `lumen-demo`. The demo data resets every night.

<!-- TODO: add the live demo link and a GIF of the envelope opening -->

## How it works

- Guests get one shared link. They pick their name from the guest list. A guest whose name is missing types it in, and the host sees that name marked as a walk-in.
- Each guest has at most one response. A guest can change it until the response deadline. After the deadline the form closes.
- A response is attending or not attending, with an optional dietary note and an optional message. Only the host sees the messages.
- The host page at `/host` shows totals for attending, not attending and no reply, plus every guest's answer. The CSV export opens in Excel with Khmer names intact.

The terms above are defined in [GLOSSARY.md](GLOSSARY.md).

## Stack

Next.js 16 with Cache Components, React 19, TypeScript 7, Tailwind CSS 4, Base UI, motion, react-hook-form and zod. Prisma 7 stores data in PostgreSQL. Vitest runs the unit tests and Playwright runs the end-to-end tests. There is no separate API server: [ADR 0001](docs/adr/0001-nextjs-without-express.md) explains why.

The invitation page is prerendered as a static shell. Only the response form reads the database, so it streams in per request.

## Run it locally

You need Node 26, pnpm and Docker.

```bash
pnpm install
cp .env.example .env
pnpm db:up        # starts only Postgres, on port 5433
pnpm db:migrate   # creates the tables
pnpm db:seed      # loads the guest list
pnpm dev
```

Open http://localhost:3000.

### Run it with Docker only

If you have Docker but not Node or pnpm, one command builds and starts everything:

```bash
docker compose up --build
```

The `migrate` service applies the migrations and loads the guest list, then exits. The `app` service starts after it, on http://localhost:3000. It runs the production build, so code changes need another `docker compose up --build`. Compose reads `HOST_PASSWORD` and `CRON_SECRET` from `.env` if you have one. Without it, the host page uses the demo password.

The first build takes a few minutes. The `migrate` image is about 1.7 GB, because it keeps the dev dependencies that Prisma and the seed script need. The `app` image is about 320 MB.

Stop it with `docker compose down`. Add `-v` to delete the database as well.

## Use it for your own event

Everything specific to one event lives in `src/content/`, as [ADR 0002](docs/adr/0002-one-event-per-deployment.md) describes.

1. Edit `src/content/event.ts`: name, dates with a time zone offset, response deadline, the host's contact for late replies, venue, agenda, dress code and colors.
2. Replace `src/content/logo.svg`.
3. Replace the names in `src/content/guests.ts`, then run `pnpm db:seed`. Seeding only adds names, so it is safe to run again after you add more.
4. Remove the `demo` entry from `event.ts`, and set `HOST_PASSWORD` in the environment.
5. Delete the `demo-reset` schedule from `vercel.json`.
6. Optional: add background music with `music: { src: '/music.mp3' }` and put a track you have the rights to in `public/`.

## Deploy

1. Create a Postgres database. On Vercel, add Neon from the Marketplace, which sets `DATABASE_URL`.
2. Set `HOST_PASSWORD`. For the demo, also set `CRON_SECRET` to a random string of at least 16 characters.
3. Run `pnpm db:deploy` against the production database, then `pnpm db:seed`.
4. Deploy. The build runs `prisma generate` before `next build`.

## Tests

```bash
pnpm test       # unit tests: dates, calendar file, CSV escaping, form rules
pnpm test:e2e   # a guest responds, a walk-in responds, the host sees the answer
```

GitHub Actions runs lint, format check, type check, unit tests, build and the end-to-end tests against a real Postgres on every push.

## License

MIT

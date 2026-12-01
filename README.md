# AS Motors

Showroom web app for AS Motors, Tirana. Next.js 16, mobile first.

## Run it

```bash
npm install          # also generates the Cloudflare types
npm run db:seed      # creates the local database + photo storage with the 34 cars
npm run dev          # http://localhost:3000
npm run preview      # the Cloudflare version, locally: http://localhost:8787
```

## How it's put together

- **Database (Cloudflare D1, binding `DB`)**: `migrations/` holds the tables (`cars`, `photos`);
  `lib/db.ts` reads them per request, so changes show up on the next page load.
- **Photos (Cloudflare R2, binding `PHOTOS`)**: each photo is stored as the 1080px original
  plus 360/640/828px copies; `app/p/[...key]/route.ts` serves them and
  `lib/image-loader.ts` picks the right size, so no paid image resizing is needed.
- **Seed data**: `scripts/seed/` has the 34 Instagram cars and their photos;
  `npm run db:seed` loads them (safe to re-run, it starts clean).
- Locally everything runs on your Mac (`.wrangler/state`).
- **Test link**: https://asmotors.tosiicp.workers.dev (`npm run deploy`). The live database
  and bucket were filled once with `npm run db:seed -- --remote`. Don't re-run that once
  real edits are made there: it resets them to the 34 starting cars.
- Hosting: `main` is live on Vercel; the `cloudflare` branch runs on Cloudflare Workers
  through the OpenNext adapter (`wrangler.jsonc`, `open-next.config.ts`).

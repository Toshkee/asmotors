# AS Motors

Showroom web app for AS Motors, Tirana. Next.js 16, mobile first.

## Run it

```bash
npm install          # also generates the Cloudflare types
cp .dev.vars.example .dev.vars   # then set an admin password and a random AUTH_SECRET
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
- **Admin (`/admin`)**: one password, like vaky.me. `lib/auth.ts` checks it against the
  `ADMIN_PASSWORD` secret and sets a signed, HttpOnly cookie valid for 30 days (no session
  table). 5 wrong tries per 5 minutes per IP, counted in D1 (`login_attempts`). Every admin
  page and action starts with `requireAdmin()`. Changing `ADMIN_PASSWORD` or `AUTH_SECRET`
  logs every device out. On Cloudflare: `npx wrangler secret put ADMIN_PASSWORD`.
  The admin lists every car (search, brand and for sale / coming soon / sold filters); "Add car" and each car open the
  same form (`app/admin/CarForm.tsx`, writes in `lib/admin-cars.ts`, checked on the server).
- **Photo uploads**: the phone resizes each photo (`lib/photo-prep.ts`: 1080px + 828/640/360px,
  WebP or JPEG where WebP can't be made) and uploads it straight away under a random key
  (`photos/<id>.webp`). Order, cover and removals are saved with the car; removed photos'
  files are deleted.
- Locally everything runs on your Mac (`.wrangler/state`).
- **Languages**: the site and the admin are in English and Albanian (AL | EN switch, one choice
  per device in the `as_lang` cookie). Site texts: `lib/i18n.ts` (English by default); admin texts:
  `lib/admin-i18n.ts`. Car values are stored in English and only translated for display.
- **Live**: https://as-motors.co. Every push to `main` deploys it automatically (Cloudflare
  Workers Builds, see the Worker's Deployments tab); `npm run deploy` still works by hand.
  The live database
  and bucket were filled once with `npm run db:seed -- --remote`. Don't re-run that once
  real edits are made there: it resets them to the 34 starting cars.
- Hosting: Cloudflare Workers through the OpenNext adapter (`wrangler.jsonc`,
  `open-next.config.ts`).

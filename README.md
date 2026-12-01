# AS Motors

Showroom web app for AS Motors, Tirana. Next.js 16, mobile first.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000 (makes the photo sizes first)
npm run preview      # the Cloudflare version, locally: http://localhost:8787
```

## How it's put together

- `lib/cars.ts`: the cars (moves to the database in step 3).
- `public/cars/<slug>/NN.webp`: original photos (1080px).
- `scripts/sizes.mjs`: makes 360/640/828px copies into `public/img/` (not in git);
  `lib/image-loader.ts` picks the right one, so no paid image resizing is needed.
- Hosting: `main` is live on Vercel; the `cloudflare` branch runs on Cloudflare
  Workers through the OpenNext adapter (`wrangler.jsonc`, `open-next.config.ts`).
  `npm run deploy` publishes it (needs `npx wrangler login` once).

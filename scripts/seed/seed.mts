// Fills the database and photo storage with the 34 Instagram cars.
//
//   npm run db:seed            local (.wrangler/state), what `npm run dev` / `preview` use
//
// Safe to re-run: it clears the cars and their photos first.
// Each photo is stored as the 1080px original plus 360/640/828px copies
// (served by app/p/[...key]/route.ts, picked by lib/image-loader.ts).
import fs from "node:fs/promises";
import sharp from "sharp";
import { getPlatformProxy } from "wrangler";
import { seedCars, seedFeatured } from "./cars.mts";

type Env = { DB: D1Database; PHOTOS: R2Bucket };

const WIDTHS = [360, 640, 828];
const pad = (n: number) => String(n).padStart(2, "0");

const proxy = await getPlatformProxy<Env>();
const { DB, PHOTOS } = proxy.env;

// Start clean: rows, then every stored car photo
await DB.batch([DB.prepare("DELETE FROM photos"), DB.prepare("DELETE FROM cars")]);
let cursor: string | undefined;
do {
  const page = await PHOTOS.list({ prefix: "cars/", cursor });
  if (page.objects.length) await PHOTOS.delete(page.objects.map((o) => o.key));
  cursor = page.truncated ? page.cursor : undefined;
} while (cursor);

const featured = new Map(seedFeatured.map((f, rank) => [f.slug, { ...f, rank }]));
const insertCar = DB.prepare(
  `INSERT INTO cars (slug, make, model, trim, year, km, hp, engine, fuel, transmission, drivetrain, body, color,
     price, sold, listed, featured_rank, featured_photo, featured_position)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, ?, ?, ?, ?)`,
);
const insertPhoto = DB.prepare("INSERT INTO photos (car_slug, key, position, blur) VALUES (?, ?, ?, ?)");

let stored = 0;
for (const c of seedCars) {
  // Cover first, then the rest in carousel order (same order the site showed before)
  const order = [c.cover, ...Array.from({ length: c.photos }, (_, i) => i).filter((i) => i !== c.cover)];
  const f = featured.get(c.slug);
  const rows: D1PreparedStatement[] = [
    insertCar.bind(
      c.slug, c.make, c.model, c.trim, c.year, c.km, c.hp, c.engine, c.fuel, c.transmission, c.drivetrain,
      c.body, c.color, c.listed, f ? f.rank : null, f ? order.indexOf(f.photo) : 0, f ? f.position : null,
    ),
  ];

  for (const [position, n] of order.entries()) {
    const key = `cars/${c.slug}/${pad(n)}.webp`;
    const original = await fs.readFile(`scripts/seed/photos/${c.slug}/${pad(n)}.webp`);
    const meta = { httpMetadata: { contentType: "image/webp" } };
    await PHOTOS.put(key, original, meta);
    for (const w of WIDTHS) {
      const copy = await sharp(original).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
      await PHOTOS.put(key.replace(/\.webp$/, `-${w}.webp`), copy, meta);
    }
    const blur = await sharp(original).resize(8, 10).webp({ quality: 40 }).toBuffer();
    rows.push(insertPhoto.bind(c.slug, key, position, `data:image/webp;base64,${blur.toString("base64")}`));
    stored += 1 + WIDTHS.length;
  }
  await DB.batch(rows);
  process.stdout.write(".");
}

const [{ n }] = (await DB.prepare("SELECT COUNT(*) AS n FROM cars").all<{ n: number }>()).results;
console.log(`\nseeded ${n} cars, ${stored} photo files`);
await proxy.dispose();

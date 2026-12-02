import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Problem } from "./admin-i18n";
import { BODIES, DRIVETRAINS, FUELS, TRANSMISSIONS } from "./cars";

/**
 * Writing cars and photos (admin only: callers must have run requireAdmin()).
 * Every value from the browser is checked here on the server, whatever was sent.
 */

export type CarFields = {
  make: string;
  model: string;
  trim: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: string;
  transmission: string;
  drivetrain: string;
  body: string;
  color: string;
  price: number | null;
  sold: boolean;
  coming: boolean;
  /** Place in the Featured strip, from 1; null = not in it */
  featured: number | null;
};

/** A photo as the form sends it: its storage key (1080px original) and tiny preview */
export type PhotoInput = { key: string; blur: string | null };

export type FieldErrors = Partial<Record<keyof CarFields | "photos", Problem>>;

const SLUG = /^[a-z0-9-]+$/;
/** The first 34 cars' photos, and photos added in the admin */
const PHOTO_KEY = /^(cars\/[a-z0-9-]+\/[A-Za-z0-9_-]+|photos\/[a-z0-9]+)\.(webp|jpg)$/;
const NEW_PHOTO_KEY = /^photos\/[a-z0-9]{20}\.(webp|jpg)$/;
const BLUR = /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]{1,3000}$/;
export const SIZES = [360, 640, 828] as const;
const MAX_PHOTOS = 40;

/** The original plus its smaller copies: photos/abc.webp, photos/abc-360.webp, ... */
const filesOf = (key: string) => [key, ...SIZES.map((w) => key.replace(/\.(webp|jpg)$/, `-${w}.$1`))];

async function cf() {
  return (await getCloudflareContext({ async: true })).env;
}

/** Reads and checks the car form. Numbers may be typed with dots or spaces ("12.500"). */
export function parseCarForm(
  form: FormData,
): { data: CarFields; photos: PhotoInput[] } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const text = (name: keyof CarFields, max: number, required = true) => {
    const v = String(form.get(name) ?? "").trim().replace(/\s+/g, " ");
    if (required && !v) errors[name] = { c: "required" };
    else if (v.length > max) errors[name] = { c: "tooLong", max };
    return v;
  };
  const number = (name: keyof CarFields, min: number, max: number, optional = false) => {
    const raw = String(form.get(name) ?? "").trim();
    if (!raw) {
      if (!optional) errors[name] = { c: "required" };
      return null;
    }
    const digits = raw.replace(/[\s.,'€]/g, "");
    const n = Number(digits);
    if (!/^\d+$/.test(digits) || n < min || n > max) {
      errors[name] = { c: "range", min, max };
      return null;
    }
    return n;
  };
  const choice = (name: keyof CarFields, options: readonly string[]) => {
    const v = String(form.get(name) ?? "");
    if (!options.includes(v)) errors[name] = { c: "pick" };
    return v;
  };

  let photos: PhotoInput[] = [];
  try {
    const raw = JSON.parse(String(form.get("photos") ?? "[]")) as unknown;
    if (!Array.isArray(raw) || raw.length > MAX_PHOTOS) throw new Error();
    photos = raw.map((p: { key?: unknown; blur?: unknown }) => {
      if (typeof p?.key !== "string" || !PHOTO_KEY.test(p.key)) throw new Error();
      const blur = typeof p.blur === "string" && BLUR.test(p.blur) ? p.blur : null;
      return { key: p.key, blur };
    });
    if (new Set(photos.map((p) => p.key)).size !== photos.length) throw new Error();
  } catch {
    errors.photos = { c: "photosBroken" };
  }
  if (!errors.photos && !photos.length) errors.photos = { c: "noPhotos" };

  // For sale (anything unexpected counts as this), coming soon or sold
  const status = String(form.get("status") ?? "");

  const thisYear = new Date().getFullYear();
  const data: CarFields = {
    make: text("make", 40),
    model: text("model", 60),
    trim: text("trim", 80, false),
    year: number("year", 1950, thisYear + 1) ?? 0,
    km: number("km", 0, 2_000_000, true),
    hp: number("hp", 1, 2_000) ?? 0,
    engine: text("engine", 40),
    fuel: choice("fuel", FUELS),
    transmission: choice("transmission", TRANSMISSIONS),
    drivetrain: choice("drivetrain", DRIVETRAINS),
    body: choice("body", BODIES),
    color: text("color", 40),
    price: number("price", 1, 100_000_000, true),
    sold: status === "sold",
    coming: status === "coming",
    // Sold cars leave the strip. Any place past the end means "last"
    featured:
      form.get("featured") === "on" && status !== "sold"
        ? Math.min(Math.max(1, Number.parseInt(String(form.get("featuredPos") ?? ""), 10) || 1), 100)
        : null,
  };
  return Object.keys(errors).length ? { errors } : { data, photos };
}

// ---------- Photos ----------

const isWebp = (b: Uint8Array) =>
  b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
const isJpeg = (b: Uint8Array) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/**
 * Stores one uploaded photo (already resized on the phone) under a new random key.
 * It belongs to no car until the car is saved with it.
 */
export async function storePhoto(form: FormData): Promise<string | null> {
  const ext = form.get("ext") === "jpg" ? "jpg" : "webp";
  const files = ["full", ...SIZES.map(String)].map((name) => form.get(name));
  if (!files.every((f): f is File => f instanceof File && f.size > 0 && f.size <= 4 * 1024 * 1024)) return null;
  const bytes = await Promise.all(files.map(async (f) => new Uint8Array(await f.arrayBuffer())));
  if (!bytes.every(ext === "jpg" ? isJpeg : isWebp)) return null;

  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  const key = `photos/${id}.${ext}`;
  const env = await cf();
  const contentType = ext === "jpg" ? "image/jpeg" : "image/webp";
  await Promise.all(filesOf(key).map((k, i) => env.PHOTOS.put(k, bytes[i], { httpMetadata: { contentType } })));
  return key;
}

async function deletePhotoFiles(keys: string[]) {
  if (!keys.length) return;
  const env = await cf();
  const all = keys.flatMap(filesOf);
  for (let i = 0; i < all.length; i += 1000) await env.PHOTOS.delete(all.slice(i, i + 1000));
}

/** Deletes freshly uploaded photos that ended up not being used (removed before saving) */
export async function discardPhotos(keys: string[]) {
  const fresh = keys.filter((k) => NEW_PHOTO_KEY.test(k)).slice(0, MAX_PHOTOS);
  if (!fresh.length) return;
  const env = await cf();
  const used = await env.DB.prepare(`SELECT key FROM photos WHERE key IN (${fresh.map(() => "?").join(",")})`)
    .bind(...fresh)
    .all<{ key: string }>();
  const inUse = new Set(used.results.map((r) => r.key));
  await deletePhotoFiles(fresh.filter((k) => !inUse.has(k)));
}

/**
 * Checks the photo list for a car: each photo must already be this car's, or be a
 * new upload that exists in storage and isn't used by another car.
 */
async function checkPhotos(slug: string | null, photos: PhotoInput[]) {
  const env = await cf();
  const current = slug
    ? (await env.DB.prepare("SELECT key FROM photos WHERE car_slug = ?").bind(slug).all<{ key: string }>()).results.map(
        (r) => r.key,
      )
    : [];
  const fresh = photos.filter((p) => !current.includes(p.key));
  for (const p of fresh) {
    if (!NEW_PHOTO_KEY.test(p.key) || !(await env.PHOTOS.head(p.key))) return { ok: false as const };
  }
  if (fresh.length) {
    const taken = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM photos WHERE key IN (${fresh.map(() => "?").join(",")})`,
    )
      .bind(...fresh.map((p) => p.key))
      .first<{ n: number }>();
    if (taken?.n) return { ok: false as const };
  }
  const removed = current.filter((k) => !photos.some((p) => p.key === k));
  return { ok: true as const, removed };
}

function photoRows(env: CloudflareEnv, slug: string, photos: PhotoInput[]) {
  return [
    env.DB.prepare("DELETE FROM photos WHERE car_slug = ?").bind(slug),
    ...photos.map((p, i) =>
      env.DB.prepare("INSERT INTO photos (car_slug, key, position, blur) VALUES (?, ?, ?, ?)").bind(
        slug,
        p.key,
        i,
        p.blur,
      ),
    ),
  ];
}

// ---------- Cars ----------

const carValues = (c: CarFields) =>
  [c.make, c.model, c.trim, c.year, c.km, c.hp, c.engine, c.fuel, c.transmission, c.drivetrain, c.body, c.color,
    c.price, c.sold ? 1 : 0, c.coming ? 1 : 0] as const;

/** Default crop for the strip's wide photos (the cars sit a little below the middle of the cover) */
const FEATURED_CROP = "center 60%";

/**
 * Puts the car at its place in the Featured strip (or takes it out) and numbers the
 * strip 0, 1, 2... again, so the order never has gaps or ties.
 */
async function featuredRows(env: CloudflareEnv, slug: string, place: number | null) {
  const strip = (
    await env.DB.prepare("SELECT slug FROM cars WHERE featured_rank IS NOT NULL AND slug != ? ORDER BY featured_rank")
      .bind(slug)
      .all<{ slug: string }>()
  ).results.map((r) => r.slug);
  if (place !== null) strip.splice(Math.min(place - 1, strip.length), 0, slug);
  return [
    ...(place === null
      ? [env.DB.prepare("UPDATE cars SET featured_rank = NULL WHERE slug = ?").bind(slug)]
      : [
          env.DB.prepare("UPDATE cars SET featured_position = COALESCE(featured_position, ?) WHERE slug = ?").bind(
            FEATURED_CROP,
            slug,
          ),
        ]),
    ...strip.map((s, i) => env.DB.prepare("UPDATE cars SET featured_rank = ? WHERE slug = ?").bind(i, s)),
  ];
}

export type WriteResult = { ok: true; slug: string } | { ok: false; error: "gone" | "photosMissing" };

/** Saves the details and the photo list (order = display order, first = cover) */
export async function updateCar(slug: string, c: CarFields, photos: PhotoInput[]): Promise<WriteResult> {
  if (!SLUG.test(slug)) return { ok: false, error: "gone" };
  const check = await checkPhotos(slug, photos);
  if (!check.ok) return { ok: false, error: "photosMissing" };
  const env = await cf();
  const [res] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE cars SET make = ?, model = ?, trim = ?, year = ?, km = ?, hp = ?, engine = ?, fuel = ?,
         transmission = ?, drivetrain = ?, body = ?, color = ?, price = ?, sold = ?, coming = ?, updated_at = datetime('now')
       WHERE slug = ?`,
    ).bind(...carValues(c), slug),
    ...photoRows(env, slug, photos),
    ...(await featuredRows(env, slug, c.featured)),
  ]);
  if (res.meta.changes !== 1) return { ok: false, error: "gone" };
  await deletePhotoFiles(check.removed).catch(() => {}); // a leftover file would be harmless
  return { ok: true, slug };
}

/** URL name from the car's name: "BMW X5 xDrive40i" -> bmw-x5-xdrive40i (-2, -3... if taken) */
async function newSlug(c: CarFields) {
  const base =
    `${c.make} ${c.model} ${c.trim}`
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60)
      .replace(/-$/, "") || "car";
  const env = await cf();
  const taken = new Set(
    (
      await env.DB.prepare("SELECT slug FROM cars WHERE slug = ? OR slug LIKE ?").bind(base, `${base}-%`).all<{
        slug: string;
      }>()
    ).results.map((r) => r.slug),
  );
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** Adds a new car (listed today, so it shows first) with its photos */
export async function createCar(c: CarFields, photos: PhotoInput[]): Promise<WriteResult> {
  const check = await checkPhotos(null, photos);
  if (!check.ok) return { ok: false, error: "photosMissing" };
  const env = await cf();
  const slug = await newSlug(c);
  const today = new Date().toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO cars (make, model, trim, year, km, hp, engine, fuel, transmission, drivetrain, body, color,
         price, sold, coming, slug, listed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(...carValues(c), slug, today),
    ...photoRows(env, slug, photos),
    ...(await featuredRows(env, slug, c.featured)),
  ]);
  return { ok: true, slug };
}

/** Removes the car, its photo rows and every photo file (all sizes) */
export async function deleteCar(slug: string): Promise<boolean> {
  if (!SLUG.test(slug)) return false;
  const env = await cf();
  const keys = (
    await env.DB.prepare("SELECT key FROM photos WHERE car_slug = ?").bind(slug).all<{ key: string }>()
  ).results.map((r) => r.key);
  const [, res] = await env.DB.batch([
    env.DB.prepare("DELETE FROM photos WHERE car_slug = ?").bind(slug),
    env.DB.prepare("DELETE FROM cars WHERE slug = ?").bind(slug),
  ]);
  if (res.meta.changes !== 1) return false;

  // The car is gone from the site now; clean up its files (a leftover file would be harmless)
  try {
    await deletePhotoFiles(keys);
    let cursor: string | undefined; // the first 34 cars keep their files in cars/<slug>/
    do {
      const page = await env.PHOTOS.list({ prefix: `cars/${slug}/`, cursor });
      if (page.objects.length) await env.PHOTOS.delete(page.objects.map((o) => o.key));
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
  } catch {}
  return true;
}

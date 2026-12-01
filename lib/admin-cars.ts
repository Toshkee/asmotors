import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { BODIES, DRIVETRAINS, FUELS, TRANSMISSIONS } from "./cars";

/**
 * Writing cars (admin only: callers must have run requireAdmin()).
 * Every value from the form is checked here on the server, whatever the browser sent.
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
};

export type FieldErrors = Partial<Record<keyof CarFields, string>>;

const SLUG = /^[a-z0-9-]+$/;

/** Reads and checks the edit form. Numbers may be typed with dots or spaces ("12.500"). */
export function parseCarForm(form: FormData): { data: CarFields } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const text = (name: keyof CarFields, label: string, max: number, required = true) => {
    const v = String(form.get(name) ?? "").trim().replace(/\s+/g, " ");
    if (required && !v) errors[name] = `Enter the ${label}.`;
    else if (v.length > max) errors[name] = `Keep it under ${max} characters.`;
    return v;
  };
  const number = (name: keyof CarFields, label: string, min: number, max: number, optional = false) => {
    const raw = String(form.get(name) ?? "").trim();
    if (!raw) {
      if (!optional) errors[name] = `Enter the ${label}.`;
      return null;
    }
    const digits = raw.replace(/[\s.,'€]/g, "");
    const n = Number(digits);
    if (!/^\d+$/.test(digits) || n < min || n > max) {
      errors[name] = `Enter a number between ${min.toLocaleString("de-DE")} and ${max.toLocaleString("de-DE")}.`;
      return null;
    }
    return n;
  };
  const choice = (name: keyof CarFields, options: readonly string[]) => {
    const v = String(form.get(name) ?? "");
    if (!options.includes(v)) errors[name] = "Pick one.";
    return v;
  };

  const thisYear = new Date().getFullYear();
  const data: CarFields = {
    make: text("make", "make", 40),
    model: text("model", "model", 60),
    trim: text("trim", "version", 80, false),
    year: number("year", "year", 1950, thisYear + 1) ?? 0,
    km: number("km", "km", 0, 2_000_000, true),
    hp: number("hp", "horsepower", 1, 2_000) ?? 0,
    engine: text("engine", "engine", 40),
    fuel: choice("fuel", FUELS),
    transmission: choice("transmission", TRANSMISSIONS),
    drivetrain: choice("drivetrain", DRIVETRAINS),
    body: choice("body", BODIES),
    color: text("color", "colour", 40),
    price: number("price", "price", 1, 100_000_000, true),
    sold: form.get("sold") === "on",
  };
  return Object.keys(errors).length ? { errors } : { data };
}

async function db() {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}

/** Returns false when there is no car with that slug */
export async function updateCar(slug: string, c: CarFields): Promise<boolean> {
  if (!SLUG.test(slug)) return false;
  const env = await db();
  const res = await env.DB.prepare(
    `UPDATE cars SET make = ?, model = ?, trim = ?, year = ?, km = ?, hp = ?, engine = ?, fuel = ?,
       transmission = ?, drivetrain = ?, body = ?, color = ?, price = ?, sold = ?, updated_at = datetime('now')
     WHERE slug = ?`,
  )
    .bind(c.make, c.model, c.trim, c.year, c.km, c.hp, c.engine, c.fuel, c.transmission, c.drivetrain, c.body,
      c.color, c.price, c.sold ? 1 : 0, slug)
    .run();
  return res.meta.changes === 1;
}

/** Removes the car, its photo rows and every photo file (all sizes) */
export async function deleteCar(slug: string): Promise<boolean> {
  if (!SLUG.test(slug)) return false;
  const env = await db();
  const [, res] = await env.DB.batch([
    env.DB.prepare("DELETE FROM photos WHERE car_slug = ?").bind(slug),
    env.DB.prepare("DELETE FROM cars WHERE slug = ?").bind(slug),
  ]);
  if (res.meta.changes !== 1) return false;

  // The car is gone from the site now; clean up its files (a leftover file would be harmless)
  let cursor: string | undefined;
  do {
    const page = await env.PHOTOS.list({ prefix: `cars/${slug}/`, cursor });
    if (page.objects.length) await env.PHOTOS.delete(page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return true;
}

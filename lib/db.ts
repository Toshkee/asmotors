import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { connection } from "next/server";
import { cache } from "react";
import type { Body, Car, Fuel } from "./cars";

/**
 * Reads cars from the D1 database (binding DB).
 *
 * Runs per request, so an edit in the admin shows up on the next page load.
 * `connection()` keeps these reads out of the build-time prerender, where there
 * is no database; React's `cache()` makes every component in one request share
 * a single query.
 */

type CarRow = {
  slug: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: Fuel;
  transmission: Car["transmission"];
  drivetrain: Car["drivetrain"];
  body: Body;
  color: string;
  price: number | null;
  sold: number;
  coming: number;
  listed: string;
  featured_rank: number | null;
  featured_photo: number;
  featured_position: string | null;
};

type PhotoRow = { car_slug: string; key: string; blur: string | null };

/** Site URL for a photo stored in R2 (served by app/p/[...key]/route.ts) */
export const photoUrl = (key: string) => `/p/${key}`;

export const getCars = cache(async (): Promise<Car[]> => {
  await connection();
  const { env } = await getCloudflareContext({ async: true });
  const [cars, photos] = await env.DB.batch([
    env.DB.prepare("SELECT * FROM cars"),
    env.DB.prepare("SELECT car_slug, key, blur FROM photos ORDER BY car_slug, position"),
  ]);

  const bySlug = new Map<string, Car["photos"]>();
  for (const p of photos.results as PhotoRow[]) {
    const list = bySlug.get(p.car_slug) ?? [];
    list.push({ src: photoUrl(p.key), blur: p.blur ?? undefined });
    bySlug.set(p.car_slug, list);
  }

  return (cars.results as CarRow[]).map((r) => ({
    slug: r.slug,
    make: r.make,
    model: r.model,
    trim: r.trim,
    year: r.year,
    km: r.km,
    hp: r.hp,
    engine: r.engine,
    fuel: r.fuel,
    transmission: r.transmission,
    drivetrain: r.drivetrain,
    body: r.body,
    color: r.color,
    price: r.price,
    sold: r.sold === 1,
    coming: r.coming === 1 && r.sold !== 1,
    listed: r.listed,
    photos: bySlug.get(r.slug) ?? [],
    featured:
      r.featured_rank === null
        ? null
        : { rank: r.featured_rank, photo: r.featured_photo, position: r.featured_position },
  }));
});

export const getCar = async (slug: string) => (await getCars()).find((c) => c.slug === slug);

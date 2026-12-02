// Car types and display helpers. The cars themselves live in the database (lib/db.ts).

// The choices for each field (also used by the admin form and its checks)
export const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"] as const;
export const BODIES = ["SUV", "Sedan", "Estate", "Hatchback", "Crossover", "Coupe", "Convertible", "Van"] as const;
export const TRANSMISSIONS = ["Automatic", "Manual"] as const;
export const DRIVETRAINS = ["AWD", "RWD", "FWD"] as const;

export type Fuel = (typeof FUELS)[number];
export type Body = (typeof BODIES)[number];

export type Photo = {
  /** Site URL of the 1080px original, e.g. /p/cars/<slug>/00.webp */
  src: string;
  /** Tiny base64 preview shown while the photo loads */
  blur?: string;
};

export type Car = {
  slug: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  /** null = not stated */
  km: number | null;
  hp: number;
  engine: string;
  fuel: Fuel;
  transmission: (typeof TRANSMISSIONS)[number];
  drivetrain: (typeof DRIVETRAINS)[number];
  body: Body;
  color: string;
  /** In display order, cover first */
  photos: Photo[];
  /** Price in EUR, or null for "price on request" */
  price: number | null;
  listed: string;
  /** Sold cars stay listed (greyed out with a stamp), like autoprestige.me */
  sold?: boolean;
  /** On its way to the showroom: listed with a "Coming soon" badge (never sold at the same time) */
  coming?: boolean;
  /** Shown in the top strip when set (lower = earlier) */
  featured: { rank: number; photo: number; position: string | null } | null;
};

export const coverOf = (car: Car): Photo | undefined => car.photos[0];

export const titleOf = (car: Car) => `${car.make} ${car.model} ${car.trim}`;

export const isNew = (car: Car) => car.km === 0;

/** For sale, on its way ("coming soon") or sold */
export const STATUSES = ["sale", "coming", "sold"] as const;
export type Status = (typeof STATUSES)[number];
export const statusOf = (car: Car): Status => (car.sold ? "sold" : car.coming ? "coming" : "sale");

/** Available cars first (newest first), sold ones at the end */
export const byListing = (a: Car, b: Car) =>
  Number(!!a.sold) - Number(!!b.sold) || b.listed.localeCompare(a.listed);

/** The Featured strip in order (sold cars aren't shown in it) */
export const featuredOf = (cars: Car[]) =>
  cars.filter((c) => c.featured && !c.sold).sort((a, b) => a.featured!.rank - b.featured!.rank);

/** The strip's order as the admin form shows it */
export type StripItem = { slug: string; name: string };
export const stripOf = (cars: Car[]): StripItem[] =>
  featuredOf(cars).map((c) => ({ slug: c.slug, name: `${c.make} ${c.model}` }));

/** Brands with how many cars each, most cars first */
export const brandsOf = (cars: Car[]) =>
  Array.from(new Set(cars.map((c) => c.make)))
    .map((make) => ({ make, count: cars.filter((c) => c.make === make).length }))
    .sort((a, b) => b.count - a.count || a.make.localeCompare(b.make));

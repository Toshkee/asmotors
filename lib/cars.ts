// Concept data, taken from the @asmotors.co Instagram posts (Jan–Nov 2026).
// Later this comes from the database / admin panel.
// Power: captions in PS were converted to HP (1 PS = 0.986 HP) so every card uses one unit.

export type Fuel = "Diesel" | "Petrol" | "Hybrid" | "Electric";
export type Body = "SUV" | "Sedan" | "Estate" | "Hatchback" | "Crossover" | "Coupe" | "Convertible" | "Van";

export type Car = {
  slug: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  /** null = not stated in the post */
  km: number | null;
  hp: number;
  engine: string;
  fuel: Fuel;
  transmission: "Automatic" | "Manual";
  drivetrain: "AWD" | "FWD" | "RWD";
  body: Body;
  color: string;
  photos: number;
  cover: number;
  /** Price in EUR, or null for "price on request" */
  price: number | null;
  listed: string;
  /** Sold cars stay listed (greyed out with a stamp), like autoprestige.me */
  sold?: boolean;
};

type Row = [
  slug: string, make: string, model: string, trim: string, year: number, km: number | null, hp: number,
  engine: string, fuel: Fuel, transmission: Car["transmission"], drivetrain: Car["drivetrain"], body: Body,
  color: string, photos: number, cover: number, listed: string,
];

const A = "Automatic";
// prettier-ignore
const rows: Row[] = [
  ["audi-q5-40-tdi-quattro", "Audi", "Q5", "40 TDI quattro", 2026, 0, 204, "2.0 TDI", "Diesel", A, "AWD", "SUV", "Grey", 9, 7, "2026-11-26"],
  ["vw-tiguan-r-line-4motion", "Volkswagen", "Tiguan", "R-Line 2.0 TDI DSG 4MOTION", 2026, 0, 200, "2.0 TDI", "Diesel", A, "AWD", "SUV", "Grey", 9, 7, "2026-11-21"],
  ["bmw-740-xdrive-m-sport-pro", "BMW", "740", "xDrive M Sport Pro", 2026, 0, 400, "3.0 Mild hybrid", "Petrol", A, "AWD", "Sedan", "Black", 10, 8, "2026-11-19"],
  ["mercedes-maybach-s560-4matic", "Mercedes-Benz", "Maybach S 560", "4MATIC", 2018, 133000, 469, "4.0 V8 Biturbo", "Petrol", A, "AWD", "Sedan", "Two-tone", 10, 8, "2026-11-16"],
  ["range-rover-p615-sv", "Land Rover", "Range Rover", "P615 SV", 2026, 0, 615, "4.4 V8", "Petrol", A, "AWD", "SUV", "White", 16, 9, "2026-11-15"],
  ["vw-golf-8-r-line", "Volkswagen", "Golf 8", "R-Line 2.0 TDI DSG", 2026, 0, 150, "2.0 TDI", "Diesel", A, "FWD", "Hatchback", "Black", 9, 7, "2026-11-06"],
  ["vw-tiguan-life", "Volkswagen", "Tiguan", "Life 2.0 TDI DSG", 2026, 0, 150, "2.0 TDI", "Diesel", A, "FWD", "SUV", "Blue", 10, 8, "2026-11-01"],
  ["audi-q5-40-tdi-quattro-2", "Audi", "Q5", "40 TDI quattro", 2026, 0, 204, "2.0 TDI", "Diesel", A, "AWD", "SUV", "Red", 9, 7, "2026-10-27"],
  ["bmw-740d-m-sport", "BMW", "740d", "M Sport", 2022, 91000, 340, "3.0 Diesel", "Diesel", A, "AWD", "Sedan", "Grey", 11, 9, "2026-10-21"],
  ["vw-golf-8-r-line-2", "Volkswagen", "Golf 8", "R-Line 2.0 TDI DSG", 2026, 0, 150, "2.0 TDI", "Diesel", A, "FWD", "Hatchback", "Grey", 9, 7, "2026-10-20"],
  ["porsche-cayenne-gts", "Porsche", "Cayenne", "GTS", 2026, 0, 500, "4.0 V8", "Petrol", A, "AWD", "SUV", "Black", 16, 6, "2026-10-17"],
  ["land-rover-defender-110-d350-x", "Land Rover", "Defender 110", "D350 X", 2026, 13200, 350, "3.0 Diesel", "Diesel", A, "AWD", "SUV", "Grey", 8, 6, "2026-10-06"],
  ["vw-taigo-life-dsg", "Volkswagen", "Taigo", "Life 1.0 TSI DSG", 2026, 0, 115, "1.0 TSI", "Petrol", A, "FWD", "Crossover", "Silver", 9, 7, "2026-10-04"],
  ["vw-taigo-life", "Volkswagen", "Taigo", "Life 1.0 TSI", 2026, 0, 95, "1.0 TSI", "Petrol", "Manual", "FWD", "Crossover", "Red", 8, 6, "2026-10-02"],
  ["audi-s8-exclusive-2026", "Audi", "S8", "Exclusive 4.0 TFSI quattro", 2026, 0, 571, "4.0 V8 TFSI", "Petrol", A, "AWD", "Sedan", "Black", 9, 0, "2026-09-22"],
  ["mercedes-v300d-exclusive-long", "Mercedes-Benz", "V 300 d", "4MATIC Exclusive Long", 2025, 10000, 237, "2.0 Diesel", "Diesel", A, "AWD", "Van", "Black", 11, 0, "2026-09-17"],
  ["audi-s8-exclusive-2025", "Audi", "S8", "Exclusive 4.0 TFSI quattro", 2025, 17000, 571, "4.0 V8 TFSI", "Petrol", A, "AWD", "Sedan", "Black", 8, 3, "2026-09-15"],
  ["vw-touareg-r-line-final-edition", "Volkswagen", "Touareg", "R-Line Final Edition 3.0 TDI 4MOTION", 2026, 4000, 286, "3.0 V6 TDI", "Diesel", A, "AWD", "SUV", "Grey", 12, 0, "2026-09-13"],
  ["audi-rs5-avant", "Audi", "RS5 Avant", "2.9 TFSI quattro", 2026, 0, 639, "2.9 V6 Plug-in hybrid", "Hybrid", A, "AWD", "Estate", "Red", 11, 0, "2026-09-10"],
  ["audi-e-tron-gt", "Audi", "e-tron GT", "quattro", 2024, 2500, 476, "Electric", "Electric", A, "AWD", "Sedan", "Black", 12, 0, "2026-09-07"],
  ["vw-tiguan-r-line-4motion-black", "Volkswagen", "Tiguan", "R-Line 2.0 TDI DSG 4MOTION", 2026, 0, 200, "2.0 TDI", "Diesel", A, "AWD", "SUV", "Black", 12, 0, "2026-08-20"],
  ["rolls-royce-cullinan", "Rolls-Royce", "Cullinan", "V12", 2026, 0, 555, "6.75 V12", "Petrol", A, "AWD", "SUV", "Black", 12, 0, "2026-08-15"],
  ["ferrari-purosangue", "Ferrari", "Purosangue", "V12", 2026, 0, 715, "6.5 V12", "Petrol", A, "AWD", "SUV", "Red", 12, 0, "2026-08-14"],
  ["ferrari-sf90-xx-stradale", "Ferrari", "SF90 XX Stradale", "1 of 799", 2026, 0, 1016, "4.0 V8 Plug-in hybrid", "Hybrid", A, "AWD", "Coupe", "Black", 10, 0, "2026-08-06"],
  ["mercedes-g63-amg", "Mercedes-Benz", "G 63 AMG", "4MATIC", 2026, 0, 577, "4.0 V8 Biturbo", "Petrol", A, "AWD", "SUV", "Green", 12, 0, "2026-06-04"],
  ["mercedes-g63-amg-2", "Mercedes-Benz", "G 63 AMG", "4MATIC", 2026, 0, 577, "4.0 V8 Biturbo", "Petrol", A, "AWD", "SUV", "Green", 11, 0, "2026-05-30"],
  ["ferrari-purosangue-atelier", "Ferrari", "Purosangue", "Atelier", 2025, null, 715, "6.5 V12", "Petrol", A, "AWD", "SUV", "Green", 12, 0, "2026-05-20"],
  ["ferrari-purosangue-2025", "Ferrari", "Purosangue", "V12", 2025, 4000, 715, "6.5 V12", "Petrol", A, "AWD", "SUV", "Black", 10, 0, "2026-05-19"],
  ["mercedes-g400d-amg-line", "Mercedes-Benz", "G 400 d", "AMG Line", 2023, 48000, 325, "3.0 Diesel", "Diesel", A, "AWD", "SUV", "Black", 10, 0, "2026-03-20"],
  ["audi-sq7-competition-plus", "Audi", "SQ7", "Competition Plus 4.0 TFSI quattro", 2024, 30000, 500, "4.0 V8 TFSI", "Petrol", A, "AWD", "SUV", "Black", 10, 0, "2026-03-18"],
  ["bmw-750e-xdrive-m-sport", "BMW", "750e", "xDrive M Sport", 2025, 15000, 482, "3.0 Plug-in hybrid", "Hybrid", A, "AWD", "Sedan", "Black", 12, 0, "2026-03-02"],
  ["range-rover-vogue", "Land Rover", "Range Rover", "Vogue 3.0", 2023, 71000, 247, "3.0 Diesel", "Diesel", A, "AWD", "SUV", "Green", 10, 0, "2026-01-03"],
  ["bmw-m3-competition", "BMW", "M3", "xDrive Competition", 2025, 0, 523, "3.0 Biturbo", "Petrol", A, "AWD", "Sedan", "Black", 12, 0, "2026-01-02"],
  ["mercedes-sl63-amg", "Mercedes-Benz", "SL 63 AMG", "4MATIC+", 2024, 5000, 569, "4.0 V8 Biturbo", "Petrol", A, "AWD", "Convertible", "Black", 9, 0, "2026-01-02"],
];

export const cars: Car[] = rows.map(
  ([slug, make, model, trim, year, km, hp, engine, fuel, transmission, drivetrain, body, color, photos, cover, listed]) => ({
    slug, make, model, trim, year, km, hp, engine, fuel, transmission, drivetrain, body, color, photos, cover, listed,
    price: null,
  }),
);

export const photo = (car: Car, i: number) =>
  `/cars/${car.slug}/${String(i).padStart(2, "0")}.webp`;

export const coverOf = (car: Car) => photo(car, car.cover);

/** Cover first, then the rest in carousel order */
export const photosOf = (car: Car) => {
  const all = Array.from({ length: car.photos }, (_, i) => photo(car, i));
  return [all[car.cover], ...all.filter((_, i) => i !== car.cover)];
};

export const titleOf = (car: Car) => `${car.make} ${car.model} ${car.trim}`;

export const getCar = (slug: string) => cars.find((c) => c.slug === slug);

export const isNew = (car: Car) => car.km === 0;

export const formatKm = (km: number | null) =>
  km === null ? "km on request" : km === 0 ? "0 km" : `${km.toLocaleString("de-DE")} km`;

export const formatPrice = (car: Car, short = false) =>
  car.sold
    ? "Sold"
    : car.price
      ? `€${car.price.toLocaleString("de-DE")}`
      : short
        ? "On request"
        : "Price on request";

/** Available cars first (newest first), sold ones at the end */
export const byListing = (a: Car, b: Car) =>
  Number(!!a.sold) - Number(!!b.sold) || b.listed.localeCompare(a.listed);

export const brands = Array.from(new Set(cars.map((c) => c.make)))
  .map((make) => ({ make, count: cars.filter((c) => c.make === make).length }))
  .sort((a, b) => b.count - a.count || a.make.localeCompare(b.make));

export const bodies = Array.from(new Set(cars.map((c) => c.body)));

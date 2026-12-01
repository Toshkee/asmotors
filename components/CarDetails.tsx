import { SaveButton, ShareButton } from "./CarButtons";
import { CarCard, SoldStamp } from "./CarCard";
import { Gallery } from "./Gallery";
import Link from "next/link";
import { ArrowLeft, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { btn } from "./ActionBar";
import { blurOf } from "@/lib/blur";
import {
  type Car,
  byListing,
  cars,
  coverOf,
  formatKm,
  formatPrice,
  isNew,
  photosOf,
  titleOf,
} from "@/lib/cars";
import { site, waLink } from "@/lib/site";

export const enquiry = (car: Car) =>
  `Hi AS Motors, I'm interested in the ${titleOf(car)} (${car.year}). Is it still available?`;

/** Call + WhatsApp buttons for a car (bottom of the pop-up / phone action bar). */
export function CarActions({ car, compact = false }: { car: Car; compact?: boolean }) {
  return (
    <div className="flex gap-2">
      <a href={site.phoneHref} className={`${btn("ghost")} max-w-[38%]`}>
        <PhoneIcon /> {compact ? "Call" : site.phone}
      </a>
      <a href={waLink(enquiry(car))} className={btn("primary")}>
        <WhatsAppIcon /> {car.sold ? "Ask about similar" : "Ask about this car"}
      </a>
    </div>
  );
}

/**
 * Everything about one car. Used both in the pop-up (opened from the grid)
 * and on the full page (opened from a shared link).
 */
export function CarDetails({ car, variant }: { car: Car; variant: "page" | "sheet" }) {
  const sheet = variant === "sheet";
  const photos = photosOf(car).map((src) => ({ src, blur: blurOf(src) }));
  const title = titleOf(car);

  const specs: [string, string][] = [
    ["Year", String(car.year)],
    ["Mileage", formatKm(car.km)],
    ["Power", `${car.hp} HP`],
    ["Engine", car.engine],
    ["Fuel", car.fuel],
    ["Gearbox", car.transmission],
    ["Drive", car.drivetrain],
    ["Body", car.body],
    ["Colour", car.color],
    ["Condition", car.km === null ? "Ask us" : isNew(car) ? "New" : "Used"],
  ];

  const similar = cars
    .filter((c) => c.slug !== car.slug && !c.sold && (c.make === car.make || c.body === car.body))
    .sort(byListing)
    .slice(0, 4);

  return (
    <div>
      <div
        className={
          sheet
            ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8 lg:p-6"
            : "lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)] lg:items-start lg:gap-10"
        }
      >
        <div className={`relative ${car.sold ? "grayscale" : ""}`}>
          <Gallery photos={photos} alt={title} twoUp={!sheet} />
          {!sheet && (
            <Link
              href="/"
              aria-label="All cars"
              className="absolute top-3 left-3 z-10 flex h-10 items-center gap-1.5 rounded-full bg-black/55 pr-3.5 pl-3 text-sm font-medium backdrop-blur-md lg:hidden"
            >
              <ArrowLeft width={16} height={16} /> All cars
            </Link>
          )}
          {car.sold && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-full lg:h-[calc(100%-5.75rem)]">
              <SoldStamp />
            </div>
          )}
        </div>

        <div className={`px-gutter pt-5 lg:px-0 lg:pt-0 ${sheet ? "pb-4 lg:pr-12" : "lg:sticky lg:top-24"}`}>
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">{car.make}</p>
          <h1 className="mt-2 font-display text-[26px] leading-tight lg:text-[32px]">{car.model}</h1>
          <p className="mt-1 text-white/75">{car.trim}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {car.sold ? <Pill highlight>Sold</Pill> : car.km !== null && <Pill highlight={isNew(car)}>{isNew(car) ? "New" : "Used"}</Pill>}
            <Pill>{car.year}</Pill>
            <Pill>{formatKm(car.km)}</Pill>
            <Pill>{car.hp} HP</Pill>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <ShareButton title={`${title} ${car.year} – AS Motors`} path={`/cars/${car.slug}`} />
            <SaveButton slug={car.slug} label={title} className="border border-line !bg-panel-2 aria-pressed:!bg-brand" />
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-panel-2 p-4">
            <p className="text-xs tracking-wide text-mute uppercase">Price</p>
            <p className={`mt-1 font-display text-xl ${car.sold ? "text-brand" : ""}`}>{formatPrice(car)}</p>
            <p className="mt-1 text-sm text-mute">
              {car.sold
                ? "This car has been sold. We can source a similar one for you."
                : "Message us for the price and availability."}
            </p>
            {/* On the full page, desktop gets the buttons here (phones use the bottom bar) */}
            {!sheet && (
              <div className="mt-4 hidden lg:block">
                <CarActions car={car} />
              </div>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-line">
            {specs.map(([k, v], i) => (
              <div
                key={k}
                className={`border-line p-4 ${i % 2 === 0 ? "border-r" : ""} ${i < specs.length - 2 ? "border-b" : ""}`}
              >
                <dt className="text-xs tracking-wide text-mute uppercase">{k}</dt>
                <dd className="mt-1 text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>

          <a
            href={site.maps}
            className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-panel-2 p-4 text-sm text-white/80 transition hover:border-white/25"
          >
            <PinIcon className="shrink-0 text-brand" />
            <span>
              See it at our showroom: {site.street}, {site.landmark}
            </span>
          </a>
        </div>
      </div>

      {similar.length > 0 && (
        <section className={sheet ? "px-gutter pt-4 pb-6 lg:px-6" : "mt-12 px-gutter pb-12 lg:mt-20 lg:px-0 lg:pb-20"}>
          <h2 className="font-display text-lg lg:text-xl">You may also like</h2>
          <div
            className={`no-scrollbar bleed mt-4 flex snap-x snap-mandatory scroll-px-(--gutter) gap-3 overflow-x-auto ${
              sheet ? "lg:mx-0 lg:px-0" : "lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:px-0"
            }`}
          >
            {similar.map((c) => (
              <div key={c.slug} className={`shrink-0 snap-start ${sheet ? "w-[44%] sm:w-[32%] lg:w-[23%]" : "w-[44%] sm:w-[32%] lg:w-auto"}`}>
                <CarCard
                  car={c}
                  blur={blurOf(coverOf(c))}
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 32vw, 44vw"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Pill({ children, highlight }: { children: React.ReactNode; highlight?: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-[13px] ${
        highlight ? "bg-brand text-white" : "border border-line bg-panel-2 text-white/85"
      }`}
    >
      {children}
    </span>
  );
}

import { ShareCar } from "./ShareCar";
import { CarCard, SoldStamp } from "./CarCard";
import { Gallery } from "./Gallery";
import Link from "next/link";
import { ArrowLeft, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { btn } from "./ActionBar";
import { type Car, byListing, isNew, titleOf } from "@/lib/cars";
import { type SiteTexts, SITE_TEXTS, choiceText, colorText, conditionText, fmt, kmText, priceText } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { site, waLink } from "@/lib/site";

export const enquiry = (car: Car, t: SiteTexts) =>
  fmt(car.coming ? t.waComing : t.waCar, { car: titleOf(car), year: car.year });

/**
 * Call + WhatsApp buttons for a car (bottom of the pop-up / phone action bar).
 * Compact: Call is a square phone button, so the WhatsApp label fits on one line in Albanian.
 */
export function CarActions({ car, t, compact = false }: { car: Car; t: SiteTexts; compact?: boolean }) {
  return (
    <div className="flex gap-2">
      {compact ? (
        <a href={site.phoneHref} aria-label={t.call} className={`${btn("ghost")} w-12 flex-none`}>
          <PhoneIcon />
        </a>
      ) : (
        <a href={site.phoneHref} className={`${btn("ghost")} max-w-[38%]`}>
          <PhoneIcon /> {site.phone}
        </a>
      )}
      <a href={waLink(enquiry(car, t))} className={`${btn("primary")} whitespace-nowrap`}>
        <WhatsAppIcon /> {car.sold ? t.askSimilar : t.askThis}
      </a>
    </div>
  );
}

/**
 * Everything about one car. Used both in the pop-up (opened from the grid)
 * and on the full page (opened from a shared link).
 */
export function CarDetails({
  car,
  all,
  variant,
  lang,
}: {
  car: Car;
  all: Car[];
  variant: "page" | "sheet";
  lang: Lang;
}) {
  const t = SITE_TEXTS[lang];
  const sheet = variant === "sheet";
  const photos = car.photos;
  const title = titleOf(car);

  const specs: [string, string][] = [
    [t.year, String(car.year)],
    [t.mileage, kmText(t, car.km)],
    [t.power, `${car.hp} ${t.hp}`],
    [t.engine, car.engine],
    [t.fuel, choiceText(t, car.fuel)],
    [t.gearbox, choiceText(t, car.transmission)],
    [t.drive, choiceText(t, car.drivetrain)],
    [t.body, choiceText(t, car.body)],
    [t.colour, colorText(t, car.color)],
    [t.condition, conditionText(t, car)],
  ];

  const similar = all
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
          <Gallery photos={photos} alt={title} lang={lang} twoUp={!sheet} />
          {!sheet && (
            <Link
              href="/"
              className="absolute top-3 left-3 z-10 flex h-10 items-center gap-1.5 rounded-full bg-black/55 pr-3.5 pl-3 text-sm font-medium backdrop-blur-md lg:hidden"
            >
              <ArrowLeft width={16} height={16} /> {t.backAll}
            </Link>
          )}
          {car.sold && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-full lg:h-[calc(100%-5.75rem)]">
              <SoldStamp label={t.soldStamp} />
            </div>
          )}
          {/* Same label as on the card. On the phone page it sits under the "All cars" button */}
          {car.coming && (
            <span
              className={`pointer-events-none absolute left-3 z-10 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold tracking-wider text-ink uppercase shadow-sm shadow-black/30 lg:top-4 lg:left-4 ${
                sheet ? "top-3" : "top-16"
              }`}
            >
              {t.comingSoon}
            </span>
          )}
        </div>

        <div className={`px-gutter pt-5 lg:px-0 lg:pt-0 ${sheet ? "pb-4 lg:pr-12" : "lg:sticky lg:top-24"}`}>
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">{car.make}</p>
          <h1 className="mt-2 font-display text-[26px] leading-tight lg:text-[32px]">{car.model}</h1>
          <p className="mt-1 text-white/75">{car.trim}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {car.sold ? (
              <Pill highlight>{t.sold}</Pill>
            ) : car.coming ? (
              <Pill light>{t.comingSoon}</Pill>
            ) : (
              car.km !== null && <Pill highlight={isNew(car)}>{isNew(car) ? t.isNew : t.isUsed}</Pill>
            )}
            <Pill>{car.year}</Pill>
            <Pill>{kmText(t, car.km)}</Pill>
            <Pill>{car.hp} {t.hp}</Pill>
          </div>

          <div className="mt-3">
            <ShareCar car={car} lang={lang} />
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-panel-2 p-4">
            <p className="text-xs tracking-wide text-mute uppercase">{t.price}</p>
            <p className={`mt-1 font-display text-xl ${car.sold ? "text-brand" : ""}`}>{priceText(t, car)}</p>
            <p className="mt-1 text-sm text-mute">
              {car.sold ? t.soldNote : car.coming ? t.comingNote : t.priceNote}
            </p>
            {/* On the full page, desktop gets the buttons here (phones use the bottom bar) */}
            {!sheet && (
              <div className="mt-4 hidden lg:block">
                <CarActions car={car} t={t} />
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
              {t.seeAtShowroom} {site.street}, {t.landmarkInline}
            </span>
          </a>
        </div>
      </div>

      {similar.length > 0 && (
        <section className={sheet ? "px-gutter pt-4 pb-6 lg:px-6" : "mt-12 px-gutter pb-12 lg:mt-20 lg:px-0 lg:pb-20"}>
          <h2 className="font-display text-lg lg:text-xl">{t.alsoLike}</h2>
          <div
            className={`no-scrollbar bleed mt-4 flex snap-x snap-mandatory scroll-px-(--gutter) gap-3 overflow-x-auto ${
              sheet ? "lg:mx-0 lg:px-0" : "lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:px-0"
            }`}
          >
            {similar.map((c) => (
              <div key={c.slug} className={`shrink-0 snap-start ${sheet ? "w-[44%] sm:w-[32%] lg:w-[23%]" : "w-[44%] sm:w-[32%] lg:w-auto"}`}>
                <CarCard
                  car={c}
                  t={t}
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

function Pill({ children, highlight, light }: { children: React.ReactNode; highlight?: boolean; light?: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-[13px] ${
        highlight
          ? "bg-brand text-white"
          : light
            ? "bg-white font-medium text-ink"
            : "border border-line bg-panel-2 text-white/85"
      }`}
    >
      {children}
    </span>
  );
}

import Image from "next/image";
import Link from "next/link";
import { type Car, coverOf, isNew } from "@/lib/cars";
import { type SiteTexts, kmText, priceText } from "@/lib/i18n";

/**
 * Compact listing card: photo on top, text below (readable on busy photos),
 * sized to sit two-up on phones.
 */
export function CarCard({
  car,
  t,
  sizes = "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 50vw",
  preload = false,
}: {
  car: Car;
  t: SiteTexts;
  sizes?: string;
  preload?: boolean;
}) {
  const cover = coverOf(car);
  return (
    // scroll={false}: the car opens as an overlay, so the grid must not jump to the top
    <Link
      href={`/cars/${car.slug}`}
      scroll={false}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel transition active:scale-[0.98] hover:border-white/20 lg:rounded-3xl"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-panel-2">
        {cover && <Image
          src={cover.src}
          alt={`${car.make} ${car.model} ${car.trim}`}
          fill
          sizes={sizes}
          quality={60}
          preload={preload}
          placeholder={cover.blur ? "blur" : "empty"}
          blurDataURL={cover.blur}
          className={`object-cover transition duration-500 group-hover:scale-[1.03] ${car.sold ? "grayscale" : ""}`}
        />}
        {car.coming ? (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold tracking-wider text-ink uppercase shadow-sm shadow-black/30 lg:top-3 lg:left-3 lg:px-2.5 lg:py-1 lg:text-[11px]">
            {t.comingSoon}
          </span>
        ) : !car.sold && car.km !== null && (
          <span
            className={`absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase lg:top-3 lg:left-3 lg:px-2.5 lg:py-1 lg:text-[11px] ${
              isNew(car) ? "bg-brand" : "bg-black/60 backdrop-blur"
            }`}
          >
            {isNew(car) ? t.isNew : t.isUsed}
          </span>
        )}
        {car.sold && <SoldStamp label={t.soldStamp} />}
      </div>

      <div className="flex flex-1 flex-col p-3 lg:p-4">
        <p className="truncate text-[10px] font-semibold tracking-[0.16em] text-brand uppercase lg:text-[11px]">
          {car.make}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-[14px] leading-snug sm:text-[15px] lg:text-[17px]">
          {car.model}
        </h3>
        <p className="mt-0.5 mb-2.5 truncate text-xs text-white/60 lg:mb-3 lg:text-[13px]">{car.trim}</p>
        {/* Phones: year/km and price stacked (2-up cards are narrow); wider screens: one row */}
        <div className="mt-auto flex flex-col gap-1 border-t border-line pt-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-2 lg:pt-3 lg:text-[13px]">
          <span className="truncate text-white/65">
            {car.year} · {kmText(t, car.km)}
            <span className="hidden xl:inline"> · {car.hp} {t.hp}</span>
          </span>
          <span className={`shrink-0 font-medium ${car.sold ? "text-brand" : ""}`}>
            {priceText(t, car, true)}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function SoldStamp({ label }: { label: string }) {
  return (
    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full bg-brand px-5 py-2 text-sm font-bold tracking-[0.3em] uppercase shadow-lg shadow-black/40">
      {label}
    </span>
  );
}

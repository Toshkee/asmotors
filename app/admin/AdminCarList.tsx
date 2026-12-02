"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { type Texts, fmt } from "@/lib/admin-i18n";
import { type Car, type Status, brandsOf, coverOf, featuredOf, statusOf } from "@/lib/cars";

type Filter = "all" | Status;

/** Every car, newest first, with search, brand and for-sale / coming / sold filters. Tap a car to edit it. */
export function AdminCarList({ cars, t }: { cars: Car[]; t: Texts }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [brand, setBrand] = useState<string | null>(null);
  const brands = useMemo(() => brandsOf(cars), [cars]);
  // Place in the Featured strip (1, 2, 3...) by car
  const strip = useMemo(() => new Map(featuredOf(cars).map((c, i) => [c.slug, i + 1])), [cars]);
  // Counts follow the brand picked, so "Sold 2" means sold cars of that brand
  const ofBrand = brand ? cars.filter((c) => c.make === brand) : cars;
  const counted = (s: Status) => ofBrand.filter((c) => statusOf(c) === s).length;

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cars.filter(
      (c) =>
        (!brand || c.make === brand) &&
        (filter === "all" || statusOf(c) === filter) &&
        (!needle || `${c.make} ${c.model} ${c.trim} ${c.year}`.toLowerCase().includes(needle)),
    );
  }, [cars, q, filter, brand]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: t.all, count: ofBrand.length },
    { id: "sale", label: t.forSale, count: counted("sale") },
    { id: "coming", label: t.comingPlural, count: counted("coming") },
    { id: "sold", label: t.soldPlural, count: counted("sold") },
  ];

  return (
    <>
      <div className="relative mt-4">
        <SearchIcon width={18} height={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.searchCars}
          aria-label={t.searchCars}
          className="h-11 w-full rounded-xl border border-line bg-panel-2 pr-10 pl-10 text-base outline-none transition placeholder:text-mute focus:border-white/40 [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label={t.clearSearch}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center text-mute"
          >
            <CloseIcon width={16} height={16} />
          </button>
        )}
      </div>

      <div role="tablist" aria-label="Show" className="bleed mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={`flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-[13px] whitespace-nowrap transition sm:px-3.5 sm:text-sm ${
              filter === t.id ? "border-white bg-white text-ink" : "border-line bg-panel text-white/85 hover:border-white/25"
            }`}
          >
            {t.label} <span className={filter === t.id ? "text-ink/60" : "text-mute"}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Brands: scrolls sideways on phones */}
      <div className="bleed mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Brand">
        {[{ make: null, count: cars.length }, ...brands].map((b) => (
          <button
            key={b.make ?? "all"}
            type="button"
            aria-pressed={brand === b.make}
            onClick={() => setBrand(b.make)}
            className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] whitespace-nowrap transition ${
              brand === b.make ? "border-brand bg-brand text-white" : "border-line bg-panel text-white/80 hover:border-white/25"
            }`}
          >
            {b.make ?? t.allBrands} <span className={brand === b.make ? "text-white/75" : "text-mute"}>{b.count}</span>
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="mt-4 space-y-2">
          {shown.map((car) => (
            <li key={car.slug}>
              <CarRow car={car} place={strip.get(car.slug)} t={t} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl border border-line bg-panel px-4 py-8 text-center text-sm text-mute">
          {q.trim() ? fmt(t.noMatch, { q: q.trim() }) : filter === "sold" ? t.noSold : filter === "coming" ? t.noComing : t.noCars}
        </p>
      )}
    </>
  );
}

function CarRow({ car, place, t }: { car: Car; place?: number; t: Texts }) {
  const cover = coverOf(car);
  return (
    <Link
      href={`/admin/cars/${car.slug}`}
      className="flex items-center gap-3 rounded-2xl border border-line bg-panel p-2 pr-3 transition hover:border-white/20 active:scale-[0.99]"
    >
      <div className="relative h-[72px] w-[58px] shrink-0 overflow-hidden rounded-xl bg-panel-2">
        {cover && (
          <Image
            src={cover.src}
            alt=""
            fill
            sizes="58px"
            quality={60}
            className={`object-cover ${car.sold ? "grayscale" : ""}`}
          />
        )}
        {place && (
          <span
            title={`${t.featured} ${place}`}
            className="absolute top-1 left-1 flex h-5 items-center gap-0.5 rounded-full bg-brand px-1.5 text-[10px] font-semibold tabular-nums"
          >
            ★ {place}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">
          {car.make} {car.model}
        </p>
        <p className="truncate text-xs text-mute">{car.trim}</p>
        <p className="mt-1 truncate text-xs text-white/70">
          {car.year} · {car.km === null ? t.kmOnRequest : `${car.km.toLocaleString("de-DE")} km`}
        </p>
      </div>
      <span className="flex shrink-0 flex-col items-end gap-1 text-right text-sm">
        {car.sold ? (
          <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase">{t.soldTag}</span>
        ) : (
          <>
            {car.coming && (
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold tracking-wider text-ink uppercase">
                {t.comingTag}
              </span>
            )}
            <span className="font-medium">{car.price ? `€${car.price.toLocaleString("de-DE")}` : t.onRequest}</span>
          </>
        )}
      </span>
    </Link>
  );
}

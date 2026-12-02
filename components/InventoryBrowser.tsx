"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { CarCard } from "./CarCard";
import { Sheet } from "./Sheet";
import { CloseIcon, SearchIcon, WhatsAppIcon } from "./icons";
import { type Body, type Car, byListing } from "@/lib/cars";
import { SITE_TEXTS, choiceText, count, fmt } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { waLink } from "@/lib/site";

type Item = { car: Car };
type Sort = "newest" | "year" | "km" | "hp";
type Condition = "All" | "New" | "Used" | "Coming";

const BODY_ORDER: Body[] = ["SUV", "Sedan", "Estate", "Coupe", "Convertible", "Hatchback", "Crossover", "Van"];
const SORTS = ["newest", "year", "km", "hp"] as const;

export function InventoryBrowser({ items, lang }: { items: Item[]; lang: Lang }) {
  const t = SITE_TEXTS[lang];
  const sortLabel: Record<Sort, string> = { newest: t.sortNewest, year: t.sortYear, km: t.sortKm, hp: t.sortHp };
  const cars = (n: number) => count(n, t.carOne, t.carMany);
  const params = useSearchParams();
  // Brand lives in the URL (?brand=Ferrari): shareable, and the brand tiles above can set it.
  // Native history updates keep it instant (no server round-trip); useSearchParams follows them.
  const brand = params.get("brand") ?? "All";
  const setBrand = useCallback((b: string) => {
    const url = new URL(window.location.href);
    if (b === "All") url.searchParams.delete("brand");
    else url.searchParams.set("brand", b);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);
  const [body, setBody] = useState<Body | "All">("All");
  const [condition, setCondition] = useState<Condition>("All");
  const [sort, setSort] = useState<Sort>("newest");
  const [q, setQ] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // "Coming soon" is only offered as a filter while there are such cars
  const hasComing = items.some(({ car }) => car.coming);
  const bodies = useMemo(
    () => BODY_ORDER.filter((b) => items.some(({ car }) => car.body === b)),
    [items],
  );

  const brandTabs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { car } of items) counts.set(car.make, (counts.get(car.make) ?? 0) + 1);
    return [
      { make: "All", count: items.length },
      ...[...counts].sort((a, b) => b[1] - a[1]).map(([make, count]) => ({ make, count })),
    ];
  }, [items]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = items.filter(({ car }) => {
      if (brand !== "All" && car.make !== brand) return false;
      if (body !== "All" && car.body !== body) return false;
      if (condition === "New" && car.km !== 0) return false;
      if (condition === "Used" && car.km === 0) return false;
      if (condition === "Coming" && !car.coming) return false;
      if (needle && !`${car.make} ${car.model} ${car.trim}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    const by: Record<Sort, (a: Car, b: Car) => number> = {
      newest: byListing,
      year: (a, b) => b.year - a.year,
      km: (a, b) => (a.km ?? Infinity) - (b.km ?? Infinity),
      hp: (a, b) => b.hp - a.hp,
    };
    return [...list].sort((a, b) => by[sort](a.car, b.car));
  }, [items, brand, body, condition, q, sort]);

  const activeFilters = Number(body !== "All") + Number(condition !== "All") + Number(sort !== "newest");

  const reset = () => {
    setBrand("All");
    setBody("All");
    setCondition("All");
    setSort("newest");
    setQ("");
  };

  return (
    <div id="cars" className="scroll-mt-16">
      {/* Sticky toolbar: search + filters, brand tabs with counts */}
      <div className="bleed sticky top-14 z-30 border-b border-line bg-ink/90 py-2.5 backdrop-blur-xl lg:top-16 lg:py-3">
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">{t.searchCars}</span>
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute"
              width={18}
              height={18}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              placeholder={t.searchPlaceholder}
              className="h-11 w-full rounded-full border border-line bg-panel pr-10 pl-10 text-[16px] [&::-webkit-search-cancel-button]:hidden placeholder:text-mute focus:border-white/30 focus:outline-none"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label={t.clearSearch}
                className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-mute hover:text-white"
              >
                <CloseIcon width={16} height={16} />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="relative flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-4 text-[15px] transition hover:border-white/25"
          >
            <FilterIcon />
            <span className="hidden sm:inline">{t.filters}</span>
            {activeFilters > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] font-semibold">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        <div className="no-scrollbar bleed mt-2.5 flex gap-2 overflow-x-auto lg:mt-3 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist">
          {brandTabs.map((b) => (
            <button
              key={b.make}
              type="button"
              role="tab"
              aria-selected={brand === b.make}
              onClick={() => setBrand(b.make)}
              className={`flex h-9 shrink-0 items-center gap-2 rounded-full border pr-1.5 pl-3.5 text-sm sm:h-10 sm:pr-2 sm:pl-4 whitespace-nowrap transition ${
                brand === b.make
                  ? "border-white bg-white text-ink"
                  : "border-line bg-panel text-white/85 hover:border-white/25"
              }`}
            >
              {b.make === "All" ? t.allCars : b.make}
              <span
                className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-semibold ${
                  brand === b.make ? "bg-brand text-white" : "bg-panel-2 text-brand"
                }`}
              >
                {b.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {shown.length !== items.length && shown.length > 0 ? (
        <p className="mt-4 text-sm text-mute" aria-live="polite">
          {cars(shown.length)}
          {brand !== "All" ? ` · ${brand}` : ""}
        </p>
      ) : null}

      {shown.length > 0 ? (
        // key: re-run the entrance animation whenever the filters change
        <div
          key={`${brand}|${body}|${condition}|${sort}|${q}`}
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-6 lg:gap-5 xl:grid-cols-4"
        >
          {shown.map(({ car }, i) => (
            <div key={car.slug} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <CarCard car={car} t={t} preload={i < 2} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-line bg-panel px-6 py-8 text-center">
          <p className="font-display text-lg">{q.trim() ? fmt(t.noMatchQ, { q: q.trim() }) : t.noMatch}</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-mute">
            {t.sourceIt}
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <a
              href={waLink(fmt(t.waLooking, { q: q.trim() || t.aSpecificCar }))}
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium"
            >
              <WhatsAppIcon width={18} height={18} /> {t.askWhatsApp}
            </a>
            <button type="button" onClick={reset} className="h-11 rounded-full border border-line bg-panel-2 px-5 text-sm font-medium">
              {t.clearFilters}
            </button>
          </div>
        </div>
      )}

      {filtersOpen && (
        <Sheet
          label={t.filters}
          closeLabel={t.close}
          onClose={() => setFiltersOpen(false)}
          footer={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={reset}
                className="h-12 flex-1 rounded-xl border border-line bg-panel-2 font-medium"
              >
                {t.reset}
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="h-12 flex-[2] rounded-xl bg-brand font-medium"
              >
                {shown.length === 0
                  ? t.noMatches
                  : fmt(t.showCars, { n: shown.length, cars: shown.length === 1 ? t.carOne : t.carMany })}
              </button>
            </div>
          }
        >
          <div className="space-y-6 px-gutter pt-4 pb-6 lg:p-8">
            <h2 className="font-display text-xl">{t.filters}</h2>
            <Group title={t.condition}>
              {(["All", "New", "Used", ...(hasComing ? (["Coming"] as const) : [])] as const).map((c) => (
                <Option key={c} active={condition === c} onClick={() => setCondition(c)}>
                  {c === "New" ? t.newZeroKm : c === "Used" ? t.isUsed : c === "Coming" ? t.comingSoon : t.all}
                </Option>
              ))}
            </Group>
            <Group title={t.body}>
              {(["All", ...bodies] as const).map((b) => (
                <Option key={b} active={body === b} onClick={() => setBody(b)}>
                  {b === "All" ? t.all : choiceText(t, b)}
                </Option>
              ))}
            </Group>
            <Group title={t.sortBy}>
              {SORTS.map((s) => (
                <Option key={s} active={sort === s} onClick={() => setSort(s)}>
                  {sortLabel[s]}
                </Option>
              ))}
            </Group>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2.5 text-xs font-semibold tracking-[0.18em] text-mute uppercase">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Option({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-10 rounded-full border px-4 text-sm transition ${
        active ? "border-brand bg-brand text-white" : "border-line bg-panel-2 text-white/85 hover:border-white/25"
      }`}
    >
      {children}
    </button>
  );
}

function FilterIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

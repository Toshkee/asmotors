"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { HeartIcon } from "./CarButtons";
import { CarCard } from "./CarCard";
import { Sheet } from "./Sheet";
import { CloseIcon, SearchIcon, WhatsAppIcon } from "./icons";
import { type Body, type Car, byListing } from "@/lib/cars";
import { useSaved } from "@/lib/saved";
import { waLink } from "@/lib/site";

type Item = { car: Car; blur?: string };
type Sort = "newest" | "year" | "km" | "hp";
type Condition = "All" | "New" | "Used";

const BODY_ORDER: Body[] = ["SUV", "Sedan", "Estate", "Coupe", "Convertible", "Hatchback", "Crossover", "Van"];
const sorts: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "year", label: "Year" },
  { id: "km", label: "Lowest km" },
  { id: "hp", label: "Most HP" },
];

export function InventoryBrowser({ items }: { items: Item[] }) {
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
  const saved = useSaved();
  const SAVED = "__saved";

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
      if (brand === SAVED) {
        if (!saved.includes(car.slug)) return false;
      } else if (brand !== "All" && car.make !== brand) return false;
      if (body !== "All" && car.body !== body) return false;
      if (condition === "New" && car.km !== 0) return false;
      if (condition === "Used" && car.km === 0) return false;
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
  }, [items, brand, body, condition, q, sort, saved]);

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
            <span className="sr-only">Search cars</span>
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute"
              width={18}
              height={18}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              placeholder="Search, e.g. Q5, Defender"
              className="h-11 w-full rounded-full border border-line bg-panel pr-10 pl-10 text-[16px] [&::-webkit-search-cancel-button]:hidden placeholder:text-mute focus:border-white/30 focus:outline-none"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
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
            <span className="hidden sm:inline">Filters</span>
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
              {b.make === "All" ? "All cars" : b.make}
              <span
                className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-semibold ${
                  brand === b.make ? "bg-brand text-white" : "bg-panel-2 text-brand"
                }`}
              >
                {b.count}
              </span>
            </button>
          ))}
          {saved.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={brand === SAVED}
              onClick={() => setBrand(SAVED)}
              className={`flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm sm:h-10 sm:px-4 whitespace-nowrap transition ${
                brand === SAVED
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-panel text-white/85 hover:border-white/25"
              }`}
            >
              <HeartIcon filled size={15} /> Saved {saved.length}
            </button>
          )}
        </div>
      </div>

      {shown.length !== items.length && shown.length > 0 ? (
        <p className="mt-4 text-sm text-mute" aria-live="polite">
          {shown.length} {shown.length === 1 ? "car" : "cars"}
          {brand === SAVED ? " saved" : brand !== "All" ? ` · ${brand}` : ""}
        </p>
      ) : null}

      {shown.length > 0 ? (
        // key: re-run the entrance animation whenever the filters change
        <div
          key={`${brand}|${body}|${condition}|${sort}|${q}`}
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-6 lg:gap-5 xl:grid-cols-4"
        >
          {shown.map(({ car, blur }, i) => (
            <div key={car.slug} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <CarCard car={car} blur={blur} preload={i < 2} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-line bg-panel px-6 py-8 text-center">
          {brand === SAVED ? (
            <>
              <p className="font-display text-lg">No saved cars yet</p>
              <p className="mt-2 text-sm text-mute">Tap the heart on a car to keep it here.</p>
              <button type="button" onClick={reset} className="mt-5 h-11 rounded-full border border-line bg-panel-2 px-5 text-sm font-medium">
                Browse all cars
              </button>
            </>
          ) : (
            <>
              <p className="font-display text-lg">No cars match{q.trim() ? ` “${q.trim()}”` : ""}</p>
              <p className="mx-auto mt-2 max-w-xs text-sm text-mute">
                Looking for something specific? We can source it for you.
              </p>
              <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                <a
                  href={waLink(`Hi AS Motors, I'm looking for ${q.trim() || "a specific car"}. Can you help?`)}
                  className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium"
                >
                  <WhatsAppIcon width={18} height={18} /> Ask us on WhatsApp
                </a>
                <button type="button" onClick={reset} className="h-11 rounded-full border border-line bg-panel-2 px-5 text-sm font-medium">
                  Clear filters
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {filtersOpen && (
        <Sheet
          label="Filters"
          onClose={() => setFiltersOpen(false)}
          footer={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={reset}
                className="h-12 flex-1 rounded-xl border border-line bg-panel-2 font-medium"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="h-12 flex-[2] rounded-xl bg-brand font-medium"
              >
                {shown.length === 0 ? "No matches" : `Show ${shown.length} ${shown.length === 1 ? "car" : "cars"}`}
              </button>
            </div>
          }
        >
          <div className="space-y-6 px-gutter pt-4 pb-6 lg:p-8">
            <h2 className="font-display text-xl">Filters</h2>
            <Group title="Condition">
              {(["All", "New", "Used"] as const).map((c) => (
                <Option key={c} active={condition === c} onClick={() => setCondition(c)}>
                  {c === "New" ? "New (0 km)" : c}
                </Option>
              ))}
            </Group>
            <Group title="Body">
              {(["All", ...bodies] as const).map((b) => (
                <Option key={b} active={body === b} onClick={() => setBody(b)}>
                  {b}
                </Option>
              ))}
            </Group>
            <Group title="Sort by">
              {sorts.map((s) => (
                <Option key={s.id} active={sort === s.id} onClick={() => setSort(s.id)}>
                  {s.label}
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

"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { type Car, coverOf, formatKm, formatPrice } from "@/lib/cars";

type Filter = "all" | "sale" | "sold";

/** Every car, newest first, with search and a for-sale / sold filter. Tap a car to edit it. */
export function AdminCarList({ cars }: { cars: Car[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const sold = cars.filter((c) => c.sold).length;

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cars.filter(
      (c) =>
        (filter === "all" || (filter === "sold") === !!c.sold) &&
        (!needle || `${c.make} ${c.model} ${c.trim} ${c.year}`.toLowerCase().includes(needle)),
    );
  }, [cars, q, filter]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: cars.length },
    { id: "sale", label: "For sale", count: cars.length - sold },
    { id: "sold", label: "Sold", count: sold },
  ];

  return (
    <>
      <div className="relative mt-4">
        <SearchIcon width={18} height={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search cars"
          aria-label="Search cars"
          className="h-11 w-full rounded-xl border border-line bg-panel-2 pr-10 pl-10 text-base outline-none transition placeholder:text-mute focus:border-white/40 [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Clear search"
            className="absolute inset-y-0 right-0 grid w-10 place-items-center text-mute"
          >
            <CloseIcon width={16} height={16} />
          </button>
        )}
      </div>

      <div role="tablist" aria-label="Show" className="mt-3 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition ${
              filter === t.id ? "border-white bg-white text-ink" : "border-line bg-panel text-white/85 hover:border-white/25"
            }`}
          >
            {t.label} <span className={filter === t.id ? "text-ink/60" : "text-mute"}>{t.count}</span>
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="mt-4 space-y-2">
          {shown.map((car) => (
            <li key={car.slug}>
              <CarRow car={car} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl border border-line bg-panel px-4 py-8 text-center text-sm text-mute">
          {q.trim() ? `No cars match “${q.trim()}”.` : filter === "sold" ? "No sold cars." : "No cars."}
        </p>
      )}
    </>
  );
}

function CarRow({ car }: { car: Car }) {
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
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">
          {car.make} {car.model}
        </p>
        <p className="truncate text-xs text-mute">{car.trim}</p>
        <p className="mt-1 truncate text-xs text-white/70">
          {car.year} · {formatKm(car.km)}
        </p>
      </div>
      <span
        className={`shrink-0 text-right text-sm ${car.sold ? "rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase" : "font-medium"}`}
      >
        {formatPrice(car, true)}
      </span>
    </Link>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "./icons";
import type { Car } from "@/lib/cars";
import { type SiteTexts, kmText } from "@/lib/i18n";

/** Swipeable "Featured" strip at the top: big photos, next slide peeks in. */
export function Featured({ cars, t }: { cars: Car[]; t: SiteTexts }) {
  const items = cars
    .filter((c) => c.featured && !c.sold)
    .sort((a, b) => a.featured!.rank - b.featured!.rank);
  if (!items.length) return null;
  return (
    <section aria-label={t.featuredAria}>
      <div className="no-scrollbar bleed flex snap-x snap-mandatory scroll-px-(--gutter) gap-3 overflow-x-auto lg:gap-5">
        {items.map((car, i) => {
          const photo = car.photos[car.featured!.photo] ?? car.photos[0];
          if (!photo) return null;
          return (
            <Link
              key={car.slug}
              href={`/cars/${car.slug}`}
              scroll={false}
              className="group relative aspect-[16/11] w-[86%] shrink-0 snap-start overflow-hidden rounded-3xl border border-line bg-panel-2 sm:w-[60%] lg:aspect-[16/8] lg:w-[calc(50%-10px)]"
            >
              <Image
                src={photo.src}
                alt={`${car.make} ${car.model} ${car.trim}`}
                fill
                preload={i === 0}
                sizes="(min-width: 1024px) 45vw, (min-width: 640px) 60vw, 86vw"
                quality={75}
                placeholder="blur"
                blurDataURL={photo.blur}
                className="object-cover transition duration-700 group-hover:scale-[1.03]"
                style={{ objectPosition: car.featured!.position ?? "center" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <span
                className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase lg:top-4 lg:left-4 ${
                  car.coming ? "bg-white text-ink" : "bg-brand"
                }`}
              >
                {car.coming ? t.comingSoon : t.featured}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 lg:p-6">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase lg:text-xs">
                    {car.make} · {car.year}
                  </p>
                  <h2 className="mt-1 truncate font-display text-[17px] leading-tight sm:text-lg lg:text-2xl">
                    {car.model} <span className="hidden text-white/60 sm:inline">{car.trim}</span>
                  </h2>
                  <p className="mt-1 text-xs text-white/70 lg:text-sm">
                    {kmText(t, car.km)} · {car.hp} {t.hp}<span className="hidden sm:inline"> · {car.engine}</span>
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink transition group-hover:bg-brand group-hover:text-white">
                  <ArrowRight width={18} height={18} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

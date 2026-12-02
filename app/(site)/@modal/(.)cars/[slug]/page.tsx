import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CarActions, CarDetails } from "@/components/CarDetails";
import { CarSheet } from "@/components/CarSheet";
import { getCars } from "@/lib/db";
import { SITE_TEXTS } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { siteLang } from "@/lib/site-lang";

// Intercepts /cars/[slug] when navigating from inside the app:
// the car opens on top of the grid, the URL still changes (shareable),
// and the back button closes it. The sheet opens instantly; the car streams in.

export default async function CarModal(props: PageProps<"/cars/[slug]">) {
  const lang = await siteLang();
  const t = SITE_TEXTS[lang];
  return (
    <CarSheet label={t.carDetails} closeLabel={t.close}>
      <Suspense fallback={<SheetSkeleton />}>
        <ModalCar params={props.params} lang={lang} />
      </Suspense>
    </CarSheet>
  );
}

async function ModalCar({ params, lang }: { params: PageProps<"/cars/[slug]">["params"]; lang: Lang }) {
  const { slug } = await params;
  const all = await getCars();
  const car = all.find((c) => c.slug === slug);
  if (!car) notFound();
  return (
    <>
      <CarDetails car={car} all={all} variant="sheet" lang={lang} />
      <div className="sticky bottom-0 border-t border-line bg-panel/95 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:px-6 lg:pb-4">
        <CarActions car={car} t={SITE_TEXTS[lang]} compact />
      </div>
    </>
  );
}

function SheetSkeleton() {
  return (
    <div className="animate-pulse lg:grid lg:grid-cols-2 lg:gap-8 lg:p-6">
      <div className="aspect-[4/5] bg-panel-2 lg:rounded-2xl" />
      <div className="space-y-3 p-4 lg:p-0">
        <div className="h-3 w-24 rounded bg-panel-2" />
        <div className="h-8 w-48 rounded bg-panel-2" />
        <div className="h-4 w-40 rounded bg-panel-2" />
        <div className="h-24 rounded-2xl bg-panel-2" />
      </div>
    </div>
  );
}

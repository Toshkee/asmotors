import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "../../BackLink";
import { CarForm } from "../../CarForm";
import { adminTexts } from "@/lib/admin-lang";
import { requireAdmin } from "@/lib/auth";
import { brandsOf, stripOf } from "@/lib/cars";
import { getCars } from "@/lib/db";

export const metadata = { title: "Edit car" };

export default function EditCarPage(props: PageProps<"/admin/cars/[slug]">) {
  return (
    <Suspense fallback={<div className="mt-12 h-96 animate-pulse rounded-3xl bg-panel" />}>
      <Editor params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Editor({
  params,
  searchParams,
}: Pick<PageProps<"/admin/cars/[slug]">, "params" | "searchParams">) {
  await requireAdmin();
  const [{ slug }, { added }, cars, t] = await Promise.all([params, searchParams, getCars(), adminTexts()]);
  const car = cars.find((c) => c.slug === slug);
  if (!car) notFound();
  return (
    <>
      <BackLink label={t.allCars} />
      <CarForm
        car={car}
        makes={brandsOf(cars).map((b) => b.make)}
        strip={stripOf(cars)}
        added={added === "1"}
        t={t}
      />
    </>
  );
}

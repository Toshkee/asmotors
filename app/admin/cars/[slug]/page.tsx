import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "../../BackLink";
import { CarForm } from "../../CarForm";
import { requireAdmin } from "@/lib/auth";
import { brandsOf } from "@/lib/cars";
import { getCars } from "@/lib/db";

export const metadata = { title: "Edit car" };

export default function EditCarPage(props: PageProps<"/admin/cars/[slug]">) {
  return (
    <>
      <BackLink />
      <Suspense fallback={<div className="mt-3 h-96 animate-pulse rounded-3xl bg-panel" />}>
        <Editor params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Editor({
  params,
  searchParams,
}: Pick<PageProps<"/admin/cars/[slug]">, "params" | "searchParams">) {
  await requireAdmin();
  const [{ slug }, { added }, cars] = await Promise.all([params, searchParams, getCars()]);
  const car = cars.find((c) => c.slug === slug);
  if (!car) notFound();
  return <CarForm car={car} makes={brandsOf(cars).map((b) => b.make)} added={added === "1"} />;
}


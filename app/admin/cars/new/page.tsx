import { Suspense } from "react";
import { BackLink } from "../../BackLink";
import { CarForm } from "../../CarForm";
import { adminTexts } from "@/lib/admin-lang";
import { requireAdmin } from "@/lib/auth";
import { brandsOf, stripOf } from "@/lib/cars";
import { getCars } from "@/lib/db";

export const metadata = { title: "Add a car" };

export default function NewCarPage() {
  return (
    <Suspense fallback={<div className="mt-12 h-96 animate-pulse rounded-3xl bg-panel" />}>
      <NewCar />
    </Suspense>
  );
}

async function NewCar() {
  await requireAdmin();
  const [cars, t] = await Promise.all([getCars(), adminTexts()]);
  return (
    <>
      <BackLink label={t.allCars} />
      <CarForm makes={brandsOf(cars).map((b) => b.make)} strip={stripOf(cars)} t={t} />
    </>
  );
}

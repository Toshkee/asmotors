import { Suspense } from "react";
import { BackLink } from "../../BackLink";
import { CarForm } from "../../CarForm";
import { requireAdmin } from "@/lib/auth";
import { brandsOf } from "@/lib/cars";
import { getCars } from "@/lib/db";

export const metadata = { title: "Add a car" };

export default function NewCarPage() {
  return (
    <>
      <BackLink />
      <Suspense fallback={<div className="mt-3 h-96 animate-pulse rounded-3xl bg-panel" />}>
        <NewCar />
      </Suspense>
    </>
  );
}

async function NewCar() {
  await requireAdmin();
  const makes = brandsOf(await getCars()).map((b) => b.make);
  return <CarForm makes={makes} />;
}

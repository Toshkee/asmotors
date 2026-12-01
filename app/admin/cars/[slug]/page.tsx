import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EditCarForm } from "./EditCarForm";
import { ArrowLeft } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { getCar } from "@/lib/db";

export const metadata = { title: "Edit car" };

export default function EditCarPage(props: PageProps<"/admin/cars/[slug]">) {
  return (
    <>
      <Link href="/admin" className="-ml-1 inline-flex h-9 items-center gap-1.5 pr-2 text-sm text-mute transition hover:text-white">
        <ArrowLeft width={16} height={16} /> All cars
      </Link>
      <Suspense fallback={<div className="mt-3 h-96 animate-pulse rounded-3xl bg-panel" />}>
        <Editor params={props.params} />
      </Suspense>
    </>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/cars/[slug]">["params"] }) {
  await requireAdmin();
  const car = await getCar((await params).slug);
  if (!car) notFound();
  return <EditCarForm car={car} />;
}

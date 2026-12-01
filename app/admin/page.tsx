import Link from "next/link";
import { Suspense } from "react";
import { logout } from "./actions";
import { AdminCarList } from "./AdminCarList";
import { adminTexts } from "@/lib/admin-lang";
import { requireAdmin } from "@/lib/auth";
import { byListing } from "@/lib/cars";
import { getCars } from "@/lib/db";

export default function AdminHome(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Cars searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Cars({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const [cars, { deleted }, t] = await Promise.all([getCars(), searchParams, adminTexts()]);

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl">{t.cars}</h1>
        <div className="flex items-center gap-1">
          <form action={logout}>
            <button type="submit" className="h-10 rounded-full px-3 text-sm text-mute transition hover:text-white">
              {t.logOut}
            </button>
          </form>
          <Link
            href="/admin/cars/new"
            className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-medium transition active:scale-95"
          >
            <span className="text-lg leading-none">+</span> {t.addCar}
          </Link>
        </div>
      </div>
      {deleted && (
        <p role="status" className="mt-4 rounded-2xl border border-line bg-panel px-4 py-3 text-sm">
          {t.deleted}
        </p>
      )}
      <AdminCarList cars={[...cars].sort(byListing)} t={t} />
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="h-8 w-24 rounded bg-panel-2" />
      <div className="mt-5 h-11 rounded-xl bg-panel-2" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-[88px] rounded-2xl bg-panel" />
        ))}
      </div>
    </div>
  );
}

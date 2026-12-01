import { Suspense } from "react";
import { logout } from "./actions";
import { AdminCarList } from "./AdminCarList";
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
  const [cars, { deleted }] = await Promise.all([getCars(), searchParams]);

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl">Cars</h1>
        <form action={logout}>
          <button type="submit" className="h-9 rounded-full px-3 text-sm text-mute transition hover:text-white">
            Log out
          </button>
        </form>
      </div>
      {deleted && (
        <p role="status" className="mt-4 rounded-2xl border border-line bg-panel px-4 py-3 text-sm">
          The car was deleted.
        </p>
      )}
      <AdminCarList cars={[...cars].sort(byListing)} />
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

import { Suspense } from "react";
import { logout } from "./actions";
import { requireAdmin } from "@/lib/auth";
import { getCars } from "@/lib/db";

export default function AdminHome() {
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-3xl bg-panel" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await requireAdmin();
  const cars = await getCars();
  const sold = cars.filter((c) => c.sold).length;

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">Admin</p>
          <h1 className="mt-2 font-display text-2xl">You&apos;re logged in</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="h-10 rounded-full border border-line bg-panel px-4 text-sm transition hover:border-white/25">
            Log out
          </button>
        </form>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Stat label="Cars for sale" value={cars.length - sold} />
        <Stat label="Sold" value={sold} />
      </div>

      <p className="mt-6 rounded-2xl border border-line bg-panel p-4 text-sm text-mute">
        Editing and adding cars comes next. You stay logged in on this device for 30 days.
      </p>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-4">
      <p className="font-display text-2xl">{value}</p>
      <p className="mt-1 text-sm text-mute">{label}</p>
    </div>
  );
}

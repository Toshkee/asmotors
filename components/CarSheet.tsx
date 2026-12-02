"use client";

import { useRouter } from "next/navigation";
import { Sheet } from "./Sheet";

/** Car details opened from the grid: closing goes back, so the grid stays where it was. */
export function CarSheet({ label, closeLabel, children }: { label: string; closeLabel: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <Sheet label={label} closeLabel={closeLabel} size="xl" onClose={() => router.back()}>
      {children}
    </Sheet>
  );
}

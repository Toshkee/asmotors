"use client";

import { useRouter } from "next/navigation";
import { Sheet } from "./Sheet";

/** Car details opened from the grid: closing goes back, so the grid stays where it was. */
export function CarSheet({ label, children }: { label: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <Sheet label={label} size="xl" onClose={() => router.back()}>
      {children}
    </Sheet>
  );
}

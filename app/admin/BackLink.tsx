import Link from "next/link";
import { ArrowLeft } from "@/components/icons";

export function BackLink({ label }: { label: string }) {
  return (
    <Link href="/admin" className="-ml-1 inline-flex h-9 items-center gap-1.5 pr-2 text-sm text-mute transition hover:text-white">
      <ArrowLeft width={16} height={16} /> {label}
    </Link>
  );
}

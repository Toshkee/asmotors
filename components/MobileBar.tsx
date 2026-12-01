"use client";

import { usePathname } from "next/navigation";
import { ActionBar, btn } from "./ActionBar";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { site, waLink } from "@/lib/site";

/** Site-wide phone action bar. Car pages render their own, car-specific one. */
export function MobileBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/cars/") || pathname.startsWith("/admin")) return null;

  return (
    <ActionBar>
      <a href={site.phoneHref} className={`${btn("ghost")} max-w-[38%]`}>
        <PhoneIcon /> Call
      </a>
      <a
        href={waLink("Hi AS Motors, I'd like some info about your cars.")}
        className={btn("primary")}
      >
        <WhatsAppIcon /> WhatsApp
      </a>
    </ActionBar>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { ActionBar, btn } from "./ActionBar";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { SITE_TEXTS } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { site, waLink } from "@/lib/site";

/** Site-wide phone action bar. Car pages render their own, car-specific one. */
export function MobileBar({ lang }: { lang: Lang }) {
  const t = SITE_TEXTS[lang];
  const pathname = usePathname();
  if (pathname.startsWith("/cars/")) return null;

  return (
    <ActionBar>
      <a href={site.phoneHref} className={`${btn("ghost")} max-w-[38%]`}>
        <PhoneIcon /> {t.call}
      </a>
      <a
        href={waLink(t.waHello)}
        className={btn("primary")}
      >
        <WhatsAppIcon /> WhatsApp
      </a>
    </ActionBar>
  );
}

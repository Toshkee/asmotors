"use client";

import { useState } from "react";
import { Logo } from "./Logo";
import { Sheet } from "./Sheet";
import { InstagramIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { SITE_TEXTS } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { site, waLink } from "@/lib/site";

/** "i" button in the header: contact & showroom info in a sheet, no separate page. */
export function InfoButton({ lang }: { lang: Lang }) {
  const t = SITE_TEXTS[lang];
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-10 place-items-center rounded-full border border-line bg-panel text-[15px] font-semibold transition hover:border-white/25"
        aria-label={t.infoAria}
      >
        i
      </button>
      {open && (
        <Sheet label={t.contactTitle} closeLabel={t.close} onClose={() => setOpen(false)}>
          <div className="px-gutter pt-4 pb-6 lg:p-8">
            <Logo className="text-[18px]" />
            <p className="mt-2 text-sm text-mute">{t.tagline}</p>
            <div className="mt-6 grid gap-2.5">
              <Row href={site.maps} icon={<PinIcon />} label={t.showroom}>
                {site.street}
                <span className="block text-mute">
                  {t.landmark}, {t.city}
                </span>
              </Row>
              <Row href={site.phoneHref} icon={<PhoneIcon />} label={t.call}>
                {site.phone}
              </Row>
              <Row href={waLink(t.waHi)} icon={<WhatsAppIcon />} label="WhatsApp">
                {t.messageUs}
              </Row>
              <Row href={site.instagram} icon={<InstagramIcon />} label="Instagram">
                {site.instagramHandle}
              </Row>
            </div>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Row({
  href,
  icon,
  label,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="flex items-center gap-4 rounded-2xl border border-line bg-panel-2 p-4 transition active:scale-[0.99] hover:border-white/25"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">{icon}</span>
      <span className="text-[15px]">
        <span className="block text-xs tracking-wide text-mute uppercase">{label}</span>
        <span className="mt-0.5 block">{children}</span>
      </span>
    </a>
  );
}

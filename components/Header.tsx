import Link from "next/link";
import { InfoButton } from "./InfoButton";
import { LangSwitch } from "./LangSwitch";
import { Logo } from "./Logo";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { SITE_TEXTS } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { site, waLink } from "@/lib/site";

/**
 * Slim app bar: logo, contact actions, language. No website-style nav.
 * Without `lang` it is the same bar with just the logo (shown for the instant the
 * language is being read).
 */
export function Header({ lang }: { lang?: Lang }) {
  const t = lang && SITE_TEXTS[lang];
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-gutter lg:h-16">
        <Link href="/" aria-label={t?.homeAria ?? "AS Motors"}>
          <Logo className="text-[15px] lg:text-[18px]" />
        </Link>
        {lang && t && (
          <div className="flex items-center gap-2">
            <a
              href={waLink(t.waHello)}
              className="hidden h-10 items-center gap-2 rounded-full border border-line bg-panel px-4 text-sm font-medium transition hover:border-white/25 lg:flex"
            >
              <WhatsAppIcon width={16} height={16} /> WhatsApp
            </a>
            <a
              href={site.phoneHref}
              className="hidden h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-medium transition hover:bg-brand-dark lg:flex"
            >
              <PhoneIcon width={16} height={16} /> {site.phone}
            </a>
            <LangSwitch lang={lang} />
            <InfoButton lang={lang} />
          </div>
        )}
      </div>
    </header>
  );
}

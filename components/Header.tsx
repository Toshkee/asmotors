import Link from "next/link";
import { InfoButton } from "./InfoButton";
import { Logo } from "./Logo";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { site, waLink } from "@/lib/site";

/** Slim app bar: logo, and contact actions. No website-style nav. */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-gutter lg:h-16">
        <Link href="/" aria-label="AS Motors – all cars">
          <Logo className="text-[15px] lg:text-[18px]" />
        </Link>
        <div className="flex items-center gap-2">
          <a
            href={waLink("Hi AS Motors, I'd like some info about your cars.")}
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
          <InfoButton />
        </div>
      </div>
    </header>
  );
}

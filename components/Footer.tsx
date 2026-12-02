import { Logo } from "./Logo";
import type { SiteTexts } from "@/lib/i18n";
import { site } from "@/lib/site";

/** Minimal app footer */
export function Footer({ t }: { t: SiteTexts }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-gutter py-6 text-xs text-mute sm:flex-row sm:items-center sm:justify-between">
        <Logo className="self-start text-[13px] sm:self-auto" />
        <a href={site.maps} className="hover:text-white">
          {site.street}, {t.landmarkInline}, {t.city}
        </a>
        <span>© 2026 AS Motors</span>
      </div>
    </footer>
  );
}

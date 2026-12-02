import { NotFoundContent } from "@/components/NotFoundContent";
import { SITE_TEXTS } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

// A car that doesn't exist (any more): shown inside the shop layout, which brings the header and footer
export default async function SiteNotFound() {
  return <NotFoundContent t={SITE_TEXTS[await siteLang()]} />;
}

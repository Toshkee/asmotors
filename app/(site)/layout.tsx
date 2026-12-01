import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { MobileBar } from "@/components/MobileBar";

/** The shop: customer header with contact buttons, call bar on phones, footer, car pop-up */
export default function SiteLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <div className="pb-safe-bar flex flex-1 flex-col">
      <Intro />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {/* Reads the URL (hidden on car pages), so it waits for the request */}
      <Suspense fallback={null}>
        <MobileBar />
      </Suspense>
      {modal}
    </div>
  );
}

import type { Metadata, Viewport } from "next";
import { LANG_COOKIE } from "@/lib/lang";
import { SITE_URL } from "@/lib/site";
import { Inter, Michroma } from "next/font/google";
import Script from "next/script";
import { introScript } from "@/components/Intro";
import "./globals.css";

// Fonts are self-hosted by next/font: no request to Google, no layout shift.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AS Motors – Curated Selection of Premium Cars | Tirana",
    template: "%s | AS Motors Tirana",
  },
  description:
    "Premium new and used cars in Tirana: Audi, BMW, Mercedes-Benz, Land Rover, Porsche and Volkswagen. Bulevardi Gjergj Fishta 146, next to Hilton Garden Inn.",
  // The card shown when a link is shared (WhatsApp, Instagram, Facebook...). Car pages use their cover photo.
  openGraph: {
    type: "website",
    siteName: "AS Motors",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "AS Motors – Curated Selection of Premium Cars, Tirana" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#09090a",
  viewportFit: "cover",
};

/** Shared by the shop and the admin; each brings its own header (see (site)/layout and admin/layout) */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${michroma.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col font-sans">
        {/* Inlined in the server HTML, runs before hydration: skips the intro on repeat visits */}
        <Script id="intro" strategy="beforeInteractive">
          {introScript}
        </Script>
        {/* Albanian picked on this device: tell the browser (and screen readers) before first paint */}
        <Script id="lang" strategy="beforeInteractive">
          {`if(/(?:^|; )${LANG_COOKIE}=al(?:;|$)/.test(document.cookie))document.documentElement.lang="sq"`}
        </Script>
        {children}
      </body>
    </html>
  );
}

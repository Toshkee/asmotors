import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Michroma } from "next/font/google";
import Script from "next/script";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Intro, introScript } from "@/components/Intro";
import { MobileBar } from "@/components/MobileBar";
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
  // Set SITE_URL to the real domain when deploying (used for social share images)
  metadataBase: new URL(
    process.env.SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000"),
  ),
  title: {
    default: "AS Motors – Curated Selection of Premium Cars | Tirana",
    template: "%s | AS Motors Tirana",
  },
  description:
    "Premium new and used cars in Tirana: Audi, BMW, Mercedes-Benz, Land Rover, Porsche and Volkswagen. Bulevardi Gjergj Fishta 146, next to Hilton Garden Inn.",
};

export const viewport: Viewport = {
  themeColor: "#09090a",
  viewportFit: "cover",
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${michroma.variable} antialiased`} suppressHydrationWarning>
      <body className="pb-safe-bar flex min-h-svh flex-col font-sans">
        {/* Inlined in the server HTML, runs before hydration: skips the intro on repeat visits */}
        <Script id="intro" strategy="beforeInteractive">
          {introScript}
        </Script>
        <Intro />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        {/* Reads the URL (hidden on car pages), so it waits for the request */}
        <Suspense fallback={null}>
          <MobileBar />
        </Suspense>
        {modal}
      </body>
    </html>
  );
}

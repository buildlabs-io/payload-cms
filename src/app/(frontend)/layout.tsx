import "@/lib/styles/globals.css";

import localFont from "next/font/local";
import { getTranslations } from "next-intl/server";

import AnalyticsLayout from "@/components/layout/analytics";
import Footer from "@/components/layout/footer";
import Head from "@/components/layout/head";
import Header from "@/components/layout/header";
import { JsonLd } from "@/components/shared/elements-ssr";
import appConfig from "@/lib/core/config";
import Dal from "@/lib/core/dal";
import IntlProvider from "@/lib/providers/intl";
import { createJsonLdSite } from "@/lib/seo/jsonld";
import { generateMetadataLayout } from "@/lib/seo/metadata";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

// Two files per weight, so that the browser takes Hebrew and Latin letters from the same family.
const plexHebrew = localFont({
  src: [
    { path: "../../lib/styles/fonts/plex-hebrew-400.woff2", weight: "400" },
    { path: "../../lib/styles/fonts/plex-hebrew-700.woff2", weight: "700" },
  ],
  variable: "--font-hebrew",
  adjustFontFallback: false,
});
const plexLatin = localFont({
  src: [
    { path: "../../lib/styles/fonts/plex-latin-400.woff2", weight: "400" },
    { path: "../../lib/styles/fonts/plex-latin-700.woff2", weight: "700" },
  ],
  variable: "--font-latin",
});

export const metadata: Metadata = generateMetadataLayout();
// The header is navy in both themes.
export const viewport: Viewport = { themeColor: "#0b1b14" };

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [siteSettings, t] = await Promise.all([
    Dal.querySiteSettings(),
    getTranslations("general"),
  ]);

  return (
    <html
      lang={appConfig.LOCAL.lang}
      dir={appConfig.LOCAL.dir}
      // Tells Next.js the smooth scrolling in globals.css is on purpose, so a page change still jumps instantly.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <Head />
        <JsonLd data={createJsonLdSite(siteSettings)} />
      </head>

      <body className={`${plexHebrew.variable} ${plexLatin.variable}`}>
        <AnalyticsLayout />

        <IntlProvider>
          <a
            href="#content"
            className="sr-only z-[100] rounded-full bg-gold px-5 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
          >
            {t("skipToContent")}
          </a>
          <Header settings={siteSettings} />
          <main id="content" className="flex-1">
            {children}
          </main>
          <Footer settings={siteSettings} />
        </IntlProvider>
      </body>
    </html>
  );
}

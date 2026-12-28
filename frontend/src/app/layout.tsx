import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";

import { Providers } from "@/components/Providers";
import { t } from "@/lib/i18n";
import {
  LOCALE_HEADER,
  LOCALE_SOURCE_HEADER,
  LOCALE_STORAGE_KEY,
  openGraphUrl,
  parseLocale,
  parseLocaleSource,
  resolveLocale,
  type ResolvedLocale,
} from "@/lib/locale";

import "./globals.css";

const SITE_URL = "https://demo.rastrahm.site";
const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Legal Title Bridge — Sepolia + Solana Devnet lab",
};

/** Locale resolved by src/proxy.ts; recomputed for requests that skip it. */
async function requestLocale(): Promise<ResolvedLocale> {
  const h = await headers();
  const locale = parseLocale(h.get(LOCALE_HEADER));
  const source = parseLocaleSource(h.get(LOCALE_SOURCE_HEADER));
  if (locale && source) return { locale, source };
  return resolveLocale({
    cookie: (await cookies()).get(LOCALE_STORAGE_KEY)?.value,
    acceptLanguage: h.get("accept-language"),
  });
}

/** Localized page metadata with Open Graph and Twitter cards. */
export async function generateMetadata(): Promise<Metadata> {
  const resolved = await requestLocale();
  const { locale } = resolved;
  const dict = t(locale);
  const title = dict.metaTitle;
  const description = dict.metaDescription;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      url: openGraphUrl(SITE_URL, resolved),
      siteName: dict.brand,
      locale: locale === "es" ? "es_ES" : "en_US",
      alternateLocale: [locale === "es" ? "en_US" : "es_ES"],
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/**
 * Root layout — CSP nonce requires a request-time render (see src/proxy.ts).
 * Frame guards stay in next.config.ts headers.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Static HTML cannot carry a unique nonce; wait for the incoming request.
  await connection();
  const { locale, source } = await requestLocale();
  return (
    <html lang={locale} className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-950 text-slate-50">
        <Providers initialLocale={locale} localeSource={source}>
          {children}
        </Providers>
      </body>
    </html>
  );
}

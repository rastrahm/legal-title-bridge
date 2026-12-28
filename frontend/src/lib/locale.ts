/**
 * Locale resolution shared by the request proxy, the root layout and the client.
 * Priority: ?lang= query → stored preference → Accept-Language.
 */

import type { Locale } from "@/lib/i18n";

export const LOCALE_STORAGE_KEY = "ltb-locale";
export const LOCALE_QUERY_PARAM = "lang";
export const LOCALE_HEADER = "x-ltb-locale";
export const LOCALE_SOURCE_HEADER = "x-ltb-locale-source";
export const LOCALE_MAX_AGE_SECONDS = 31_536_000;

export type LocaleSource = "query" | "cookie" | "browser";

export interface ResolvedLocale {
  locale: Locale;
  source: LocaleSource;
}

/** Narrow an arbitrary value to a supported locale. */
export function parseLocale(value: string | null | undefined): Locale | null {
  return value === "es" || value === "en" ? value : null;
}

/** Narrow the source header forwarded by the proxy. */
export function parseLocaleSource(
  value: string | null | undefined,
): LocaleSource | null {
  return value === "query" || value === "cookie" || value === "browser"
    ? value
    : null;
}

/**
 * Spanish when the preferred Accept-Language entry starts with "es"; English otherwise.
 */
export function localeFromAcceptLanguage(
  header: string | null | undefined,
): Locale {
  if (!header) return "en";
  const entries = header
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return {
        tag: tag.trim().toLowerCase(),
        weight: Number.isFinite(weight) ? weight : 0,
        index,
      };
    })
    .filter((e) => e.tag && e.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  return entries[0]?.tag.startsWith("es") ? "es" : "en";
}

export interface ResolveLocaleInput {
  query?: string | null;
  cookie?: string | null;
  acceptLanguage?: string | null;
}

/** Resolve the locale for one request following the documented priority. */
export function resolveLocale(input: ResolveLocaleInput): ResolvedLocale {
  const query = parseLocale(input.query);
  if (query) return { locale: query, source: "query" };
  const cookie = parseLocale(input.cookie);
  if (cookie) return { locale: cookie, source: "cookie" };
  return {
    locale: localeFromAcceptLanguage(input.acceptLanguage),
    source: "browser",
  };
}

/** Open Graph URL; keeps `?lang=` when the request chose the locale explicitly. */
export function openGraphUrl(siteUrl: string, resolved: ResolvedLocale): string {
  if (resolved.source !== "query") return siteUrl;
  const url = new URL(siteUrl);
  url.searchParams.set(LOCALE_QUERY_PARAM, resolved.locale);
  return url.toString();
}

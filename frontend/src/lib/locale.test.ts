import { describe, expect, it } from "vitest";

import {
  localeFromAcceptLanguage,
  openGraphUrl,
  parseLocaleSource,
  resolveLocale,
} from "./locale";

describe("resolveLocale", () => {
  it("prefers ?lang over the cookie and the browser", () => {
    expect(
      resolveLocale({ query: "en", cookie: "es", acceptLanguage: "es-AR" }),
    ).toEqual({ locale: "en", source: "query" });
  });

  it("uses the stored cookie when there is no valid query", () => {
    expect(
      resolveLocale({ query: "fr", cookie: "es", acceptLanguage: "en-US" }),
    ).toEqual({ locale: "es", source: "cookie" });
  });

  it("falls back to Accept-Language", () => {
    expect(resolveLocale({ acceptLanguage: "es-ES,es;q=0.9" })).toEqual({
      locale: "es",
      source: "browser",
    });
    expect(resolveLocale({ cookie: "xx", acceptLanguage: "pt-BR" })).toEqual({
      locale: "en",
      source: "browser",
    });
  });

  it("reads the highest-weight Accept-Language entry", () => {
    expect(localeFromAcceptLanguage("en;q=0.2, es;q=0.8")).toBe("es");
    expect(localeFromAcceptLanguage("en-US,es;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("es;q=abc")).toBe("en");
    expect(localeFromAcceptLanguage(null)).toBe("en");
  });

  it("parses the forwarded source", () => {
    expect(parseLocaleSource("query")).toBe("query");
    expect(parseLocaleSource("other")).toBeNull();
  });
});

describe("openGraphUrl", () => {
  const site = "https://demo.rastrahm.site";
  it("keeps an explicit ?lang= parameter", () => {
    expect(openGraphUrl(site, resolveLocale({ query: "es" }))).toBe(`${site}/?lang=es`);
    expect(openGraphUrl(site, resolveLocale({ query: "en" }))).toBe(`${site}/?lang=en`);
  });
  it("omits lang when it was not in the query", () => {
    expect(openGraphUrl(site, resolveLocale({ cookie: "es" }))).toBe(site);
    expect(openGraphUrl(site, resolveLocale({ query: "fr" }))).toBe(site);
  });
});

import { NextResponse, type NextRequest } from "next/server";

import { buildContentSecurityPolicy, createCspNonce } from "@/lib/csp";
import {
  LOCALE_HEADER,
  LOCALE_MAX_AGE_SECONDS,
  LOCALE_QUERY_PARAM,
  LOCALE_SOURCE_HEADER,
  LOCALE_STORAGE_KEY,
  resolveLocale,
} from "@/lib/locale";

/**
 * Attach a per-request CSP nonce so Next.js can stamp framework scripts.
 * Next.js reads the nonce from the request CSP header during SSR.
 * Also resolves the UI locale before rendering so the first HTML is localized.
 */
export function proxy(request: NextRequest): NextResponse {
  const nonce = createCspNonce();
  const csp = buildContentSecurityPolicy({
    nonce,
    isDev: process.env.NODE_ENV === "development",
  });

  const { locale, source } = resolveLocale({
    query: request.nextUrl.searchParams.get(LOCALE_QUERY_PARAM),
    cookie: request.cookies.get(LOCALE_STORAGE_KEY)?.value,
    acceptLanguage: request.headers.get("accept-language"),
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  requestHeaders.set(LOCALE_HEADER, locale);
  requestHeaders.set(LOCALE_SOURCE_HEADER, source);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("Content-Security-Policy", csp);
  if (source === "query") {
    response.cookies.set(LOCALE_STORAGE_KEY, locale, {
      path: "/",
      maxAge: LOCALE_MAX_AGE_SECONDS,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { dictionaries, type Dictionary, type Locale } from "@/lib/i18n";
import {
  LOCALE_MAX_AGE_SECONDS,
  LOCALE_QUERY_PARAM,
  LOCALE_STORAGE_KEY,
  parseLocale,
  type LocaleSource,
} from "@/lib/locale";

function persistLocale(next: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    /* private mode */
  }
  document.cookie = `${LOCALE_STORAGE_KEY}=${next}; path=/; max-age=${LOCALE_MAX_AGE_SECONDS}; samesite=lax`;
}

function readStoredLocale(): Locale | null {
  try {
    return parseLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Keep an existing ?lang= in sync so a reload does not undo a manual switch. */
function syncQueryParam(next: Locale): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(LOCALE_QUERY_PARAM)) return;
  url.searchParams.set(LOCALE_QUERY_PARAM, next);
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Locale toggle persisted in cookie + localStorage.
 * Initial render stays on `initial` to match SSR. A ?lang= or cookie choice
 * wins over localStorage; localStorage only fills in for browser detection.
 */
export function useLocale(
  initial: Locale = "es",
  source: LocaleSource = "browser",
) {
  const [locale, setLocaleState] = useState<Locale>(initial);
  const manual = useRef(false);

  const applyLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    persistLocale(next);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (manual.current) return;
      const query = parseLocale(
        new URLSearchParams(window.location.search).get(LOCALE_QUERY_PARAM),
      );
      if (query) {
        applyLocale(query);
        return;
      }
      if (source !== "browser") {
        persistLocale(initial);
        document.documentElement.lang = initial;
        return;
      }
      const stored = readStoredLocale();
      if (stored) {
        applyLocale(stored);
        return;
      }
      document.documentElement.lang = initial;
    }, 0);
    return () => window.clearTimeout(id);
  }, [applyLocale, initial, source]);

  const setLocale = useCallback(
    (next: Locale) => {
      manual.current = true;
      syncQueryParam(next);
      applyLocale(next);
    },
    [applyLocale],
  );

  const dict: Dictionary = dictionaries[locale];
  return { locale, setLocale, dict };
}

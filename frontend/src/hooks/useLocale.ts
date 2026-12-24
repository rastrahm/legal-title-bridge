"use client";

import { useCallback, useEffect, useState } from "react";

import { dictionaries, type Dictionary, type Locale } from "@/lib/i18n";

const STORAGE_KEY = "ltb-locale";

function isLocale(value: string | null): value is Locale {
  return value === "es" || value === "en";
}

function persistLocale(next: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* private mode */
  }
  document.cookie = `${STORAGE_KEY}=${next}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Locale toggle persisted in localStorage (client-only).
 * Initial render stays on `initial` to match SSR; stored locale applies after mount.
 */
export function useLocale(initial: Locale = "es") {
  const [locale, setLocaleState] = useState<Locale>(initial);

  const applyLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    persistLocale(next);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (isLocale(stored)) {
          applyLocale(stored);
          return;
        }
      } catch {
        /* private mode */
      }
      document.documentElement.lang = locale;
    }, 0);
    return () => window.clearTimeout(id);
  }, [applyLocale, locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      applyLocale(next);
    },
    [applyLocale],
  );

  const dict: Dictionary = dictionaries[locale];
  return { locale, setLocale, dict };
}

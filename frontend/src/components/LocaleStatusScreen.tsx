"use client";

import Link from "next/link";

import { useApp } from "@/components/Providers";
import { t, type Dictionary } from "@/lib/i18n";

export interface LocaleStatusScreenProps {
  titleKey: keyof Dictionary;
  bodyKey?: keyof Dictionary;
  homeHref?: string;
  homeKey?: keyof Dictionary;
}

/**
 * Localized empty/error shell for not-found pages.
 */
export function LocaleStatusScreen({
  titleKey,
  bodyKey,
  homeHref = "/",
  homeKey = "notFoundHome",
}: LocaleStatusScreenProps) {
  const { locale } = useApp();
  const dict = t(locale);
  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">{String(dict[titleKey])}</h1>
      {bodyKey ? (
        <p className="max-w-xl text-slate-300">{String(dict[bodyKey])}</p>
      ) : null}
      <Link href={homeHref} className="text-cyan-300 underline">
        {String(dict[homeKey])}
      </Link>
    </main>
  );
}

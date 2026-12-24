"use client";

import { useApp } from "@/components/Providers";
import { t } from "@/lib/i18n";

/** Invalid assetId message for the explorer detail route. */
export function AssetInvalid() {
  const { locale } = useApp();
  const dict = t(locale);
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">{dict.assetInvalidId}</h1>
      <p className="mt-2 text-slate-400">{dict.assetInvalidHint}</p>
    </main>
  );
}

/** Suspense fallback while the asset sheet loads. */
export function AssetLoading() {
  const { locale } = useApp();
  const dict = t(locale);
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-center">
      <p>{dict.assetLoadingPage}</p>
    </main>
  );
}

"use client";

import { useApp } from "@/components/Providers";
import { t } from "@/lib/i18n";
import { localizeRuntimeMessage } from "@/lib/runtime-messages";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useApp();
  const dict = t(locale);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 px-6 text-center text-slate-50">
      <h1 className="text-3xl font-bold">{dict.errorTitle}</h1>
      <p className="max-w-xl text-slate-300">{dict.errorBody}</p>
      <p className="max-w-xl break-words text-sm text-slate-500">
        {localizeRuntimeMessage(error.message, locale)}
      </p>
      <button
        className="rounded-full bg-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200"
        type="button"
        onClick={reset}
      >
        {dict.errorRetry}
      </button>
    </main>
  );
}

"use client";

import { LocaleErrorScreen } from "@/components/LocaleErrorScreen";

export default function VerificadorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <LocaleErrorScreen error={error} reset={reset} />;
}

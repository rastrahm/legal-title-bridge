"use client";

import { LocaleErrorScreen } from "@/components/LocaleErrorScreen";

export default function CompradorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <LocaleErrorScreen error={error} reset={reset} />;
}

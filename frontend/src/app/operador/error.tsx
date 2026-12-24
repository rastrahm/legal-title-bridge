"use client";

import { LocaleErrorScreen } from "@/components/LocaleErrorScreen";

export default function OperadorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <LocaleErrorScreen error={error} reset={reset} />;
}

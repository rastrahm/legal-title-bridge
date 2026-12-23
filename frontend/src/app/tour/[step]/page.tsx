import { notFound } from "next/navigation";

import { parseTourStep } from "@/lib/tour/steps";

import { TourClient } from "../TourClient";

/**
 * One visitor tour step. Invalid ids 404; addresses never come from the URL (D14).
 */
export default async function TourStepPage({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step: raw } = await params;
  const step = parseTourStep(raw);
  if (step == null) notFound();
  return <TourClient step={step} />;
}

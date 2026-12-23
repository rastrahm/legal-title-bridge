/**
 * Public demo tour: eight visitor steps with pinned explanations.
 */

export const TOUR_STEP_COUNT = 8;

export type TourStepId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface TourStepMeta {
  id: TourStepId;
  /** i18n key suffix used by the tour client */
  slug: string;
}

export const TOUR_STEPS: readonly TourStepMeta[] = [
  { id: 1, slug: "lot" },
  { id: 2, slug: "certify" },
  { id: 3, slug: "issue" },
  { id: 4, slug: "mirror" },
  { id: 5, slug: "i2" },
  { id: 6, slug: "dvp" },
  { id: 7, slug: "replay" },
  { id: 8, slug: "lab" },
] as const;

/**
 * Parse a route param into a tour step id, or null if invalid.
 */
export function parseTourStep(raw: string): TourStepId | null {
  if (!/^[1-8]$/.test(raw)) return null;
  return Number(raw) as TourStepId;
}

export function tourHref(step: TourStepId): string {
  return `/tour/${step}`;
}

export function prevTourStep(step: TourStepId): TourStepId | null {
  return step > 1 ? ((step - 1) as TourStepId) : null;
}

export function nextTourStep(step: TourStepId): TourStepId | null {
  return step < TOUR_STEP_COUNT ? ((step + 1) as TourStepId) : null;
}

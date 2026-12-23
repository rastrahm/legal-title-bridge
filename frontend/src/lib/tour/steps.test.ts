import { describe, expect, it } from "vitest";

import {
  nextTourStep,
  parseTourStep,
  prevTourStep,
  TOUR_STEP_COUNT,
  TOUR_STEPS,
  tourHref,
} from "./steps";

describe("tour steps", () => {
  it("exposes eight ordered steps", () => {
    expect(TOUR_STEPS).toHaveLength(TOUR_STEP_COUNT);
    expect(TOUR_STEPS.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("parses route params 1-8 only", () => {
    expect(parseTourStep("1")).toBe(1);
    expect(parseTourStep("8")).toBe(8);
    expect(parseTourStep("0")).toBeNull();
    expect(parseTourStep("9")).toBeNull();
    expect(parseTourStep("01")).toBeNull();
    expect(parseTourStep("lab")).toBeNull();
  });

  it("builds hrefs and neighbour steps", () => {
    expect(tourHref(3)).toBe("/tour/3");
    expect(prevTourStep(1)).toBeNull();
    expect(prevTourStep(4)).toBe(3);
    expect(nextTourStep(8)).toBeNull();
    expect(nextTourStep(4)).toBe(5);
  });
});

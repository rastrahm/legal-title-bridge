import { describe, expect, it } from "vitest";

import { getTourStepCopy } from "./copy";
import { TOUR_STEPS, type TourStepId } from "./steps";

describe("getTourStepCopy", () => {
  it("returns non-empty ES and EN copy for all eight steps", () => {
    for (const meta of TOUR_STEPS) {
      const id = meta.id as TourStepId;
      const es = getTourStepCopy(id, "es");
      const en = getTourStepCopy(id, "en");
      expect(es.title.length).toBeGreaterThan(3);
      expect(es.explain.length).toBeGreaterThan(40);
      expect(es.fact.length).toBeGreaterThan(20);
      expect(en.title.length).toBeGreaterThan(3);
      expect(en.explain.length).toBeGreaterThan(40);
      expect(en.fact.length).toBeGreaterThan(20);
    }
  });
});

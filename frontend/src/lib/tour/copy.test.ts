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

  it("teaches the I2 rule on step 5 without a manual supply adjustment", () => {
    const es = getTourStepCopy(5, "es");
    const en = getTourStepCopy(5, "en");
    expect(es.explain).not.toMatch(/mint_to_holder|4000|5000/i);
    expect(en.explain).not.toMatch(/mint_to_holder|4000|5000/i);
    expect(es.explain).toMatch(/sin un ajuste manual/);
    expect(en.explain).toMatch(/no manual adjustment/);
    expect(es.fact).toMatch(/verde|rojo/i);
    expect(en.fact).toMatch(/green|red/i);
  });

  it("uses plain Spanish prose and no internal codes", () => {
    for (const meta of TOUR_STEPS) {
      const id = meta.id as TourStepId;
      const es = Object.values(getTourStepCopy(id, "es")).join(" ");
      const en = Object.values(getTourStepCopy(id, "en")).join(" ");
      expect(es).not.toMatch(/\b(issuer|holder|supply|tx|explorer|submit|wallets|lab)\b/);
      expect(es + en).not.toMatch(/\b(D2|D6|D14|W4|C1|C2|P1|I7)\b/);
    }
  });
});

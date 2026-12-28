import { describe, expect, it } from "vitest";

import { getScreenHelp, type HelpScreenId } from "./content";

const SCREENS: HelpScreenId[] = [
  "home",
  "activos",
  "activoDetalle",
  "cartera",
  "comprador",
  "operador",
  "verificador",
  "puente",
  "tour",
];

describe("getScreenHelp", () => {
  it("returns non-empty ES and EN help for every screen", () => {
    for (const screen of SCREENS) {
      const es = getScreenHelp(screen, "es");
      const en = getScreenHelp(screen, "en");
      expect(es.summary.length).toBeGreaterThan(20);
      expect(en.summary.length).toBeGreaterThan(20);
      expect(es.items.length).toBeGreaterThan(0);
      expect(en.items.length).toBe(es.items.length);
      for (const item of es.items) {
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.body.length).toBeGreaterThan(10);
      }
    }
  });

  it("keeps internal codes and developer references out of public help", () => {
    const banned = /\b(D2|D6|D14|W4|C1|C2|P1|I7)\b|Playwright|sessionStorage|NEXT_PUBLIC|store demo|demo store|Quitar roles|Strip roles/;
    for (const screen of SCREENS) {
      for (const locale of ["es", "en"] as const) {
        expect(JSON.stringify(getScreenHelp(screen, locale))).not.toMatch(banned);
      }
      expect(JSON.stringify(getScreenHelp(screen, "en"))).not.toMatch(
        /\/(comprador|verificador|cartera)|registral|Informed/,
      );
      expect(JSON.stringify(getScreenHelp(screen, "es"))).not.toMatch(/Network/);
    }
  });
});

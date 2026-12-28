import { describe, expect, it } from "vitest";

import { t } from "./i18n";

describe("i18n", () => {
  it("returns ES and EN dictionaries", () => {
    expect(t("es").navBridge).toBe("Puente");
    expect(t("en").navBridge).toBe("Bridge");
    expect(t("es").navTour).toBe("Recorrido");
    expect(t("en").navTour).toBe("Tour");
  });

  it("keeps ES and EN dictionaries key-symmetric", () => {
    expect(Object.keys(t("es")).sort()).toEqual(Object.keys(t("en")).sort());
  });

  it("keeps internal codes out of public copy", () => {
    const banned = /\b(D2|D6|D14|W4|C1|C2|P1|I7)\b|Playwright|store demo/i;
    for (const locale of ["es", "en"] as const) {
      for (const value of Object.values(t(locale))) {
        expect(value).not.toMatch(banned);
      }
    }
    for (const value of Object.values(t("en"))) {
      expect(value).not.toMatch(/\/(comprador|verificador|cartera)|registral|Informed by/i);
    }
  });
});

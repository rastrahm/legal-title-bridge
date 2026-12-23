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
});

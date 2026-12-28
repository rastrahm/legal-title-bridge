import { describe, expect, it } from "vitest";

import { assetStateLabel, certificationLabel } from "./asset-labels";
import { t } from "./i18n";

describe("asset labels", () => {
  it("translates asset states", () => {
    const es = t("es");
    expect(assetStateLabel(es, "Active")).toBe("Activo");
    expect(assetStateLabel(es, "Paused")).toBe("Pausado");
    expect(assetStateLabel(es, "Frozen")).toBe("Congelado");
    expect(assetStateLabel(es, "Unknown")).toBe("Desconocido");
    expect(assetStateLabel(es, "Other")).toBe("Other");
    expect(assetStateLabel(t("en"), "Active")).toBe("Active");
  });

  it("translates certification kinds", () => {
    const es = t("es");
    expect(certificationLabel(es, "existence+registral")).toBe(
      "Existencia y estado registral",
    );
    expect(certificationLabel(es, "existence")).toBe("Existencia");
    expect(certificationLabel(es, "registry")).toBe("Estado registral");
    expect(certificationLabel(es, "x")).toBe("x");
  });
});

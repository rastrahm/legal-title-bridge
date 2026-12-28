import { describe, expect, it } from "vitest";

import { localizeRuntimeMessage } from "./runtime-messages";

describe("localizeRuntimeMessage", () => {
  it("translates wallet and registry messages", () => {
    expect(localizeRuntimeMessage("Phantom not found", "es")).toMatch(/No se encontró Phantom/);
    expect(localizeRuntimeMessage("Conectá Phantom primero", "en")).toBe("Connect Phantom first.");
    expect(localizeRuntimeMessage("Unauthorized: x", "en")).toMatch(/required role/);
  });

  it("keeps captured values", () => {
    expect(localizeRuntimeMessage("Cambiá Phantom a la cuenta vendedor (abcd…)", "en")).toBe(
      "Switch Phantom to the seller account (abcd…)",
    );
  });

  it("hides developer configuration names", () => {
    const msg = localizeRuntimeMessage("Falta Lab USD: definí NEXT_PUBLIC_PAYMENT_MINT", "es");
    expect(msg).not.toContain("NEXT_PUBLIC");
  });

  it("passes unknown messages through", () => {
    expect(localizeRuntimeMessage("custom", "en")).toBe("custom");
  });
});

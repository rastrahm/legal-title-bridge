import { id } from "ethers";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hasRole = vi.fn();

vi.mock("@/lib/eth-rpc", () => ({
  getReadOnlyEthProvider: vi.fn(() => ({})),
}));

vi.mock("ethers", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ethers")>();
  class MockContract {
    hasRole = hasRole;
  }
  return { ...actual, Contract: MockContract };
});

import { t } from "@/lib/i18n";

import { readVerifierRoles, verifierRoleWarning } from "./role-read";

describe("role-read", () => {
  beforeEach(() => {
    hasRole.mockReset();
  });

  it("reads both roles from the chain", async () => {
    hasRole.mockImplementation(async (role: string) => role === id("CERTIFIER_ROLE"));
    await expect(readVerifierRoles("0x1", "0x2", "0x3")).resolves.toEqual({
      verifier: false,
      certifier: true,
    });
  });

  it("returns null on RPC failure", async () => {
    hasRole.mockRejectedValue(new Error("down"));
    await expect(readVerifierRoles("0x1", "0x2", "0x3")).resolves.toBeNull();
  });

  it("explains which role is missing", () => {
    const es = t("es");
    expect(verifierRoleWarning(null, es)).toBe(es.verifierRoleUnknown);
    expect(verifierRoleWarning({ verifier: false, certifier: false }, es)).toBe(es.verifierNoRole);
    expect(verifierRoleWarning({ verifier: false, certifier: true }, es)).toBe(es.verifierNoVerifierRole);
    expect(verifierRoleWarning({ verifier: true, certifier: false }, es)).toBe(es.verifierNoCertifierRole);
    expect(verifierRoleWarning({ verifier: true, certifier: true }, es)).toBeNull();
  });
});

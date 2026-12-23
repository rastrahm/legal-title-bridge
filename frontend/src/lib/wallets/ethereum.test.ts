import { describe, expect, it, vi } from "vitest";

import {
  connectMetaMask,
  connectMetaMaskE2eStub,
  connectMetaMaskOnExpectedNetwork,
  ensureEthNetwork,
  resolveMetaMaskProvider,
  type EthProvider,
} from "./ethereum";

function mockProvider(handlers: Record<string, unknown>): EthProvider {
  return {
    request: vi.fn(async ({ method }: { method: string }) => {
      if (!(method in handlers)) throw new Error(`unexpected ${method}`);
      const v = handlers[method];
      return typeof v === "function" ? (v as () => unknown)() : v;
    }),
  };
}

describe("ethereum wallet helpers", () => {
  it("resolveMetaMaskProvider prefers MetaMask over Phantom", () => {
    const phantom = { isPhantom: true, request: vi.fn() } as EthProvider;
    const metamask = { isMetaMask: true, request: vi.fn() } as EthProvider;
    const injected = {
      isPhantom: true,
      providers: [phantom, metamask],
      request: vi.fn(),
    } as EthProvider;
    expect(resolveMetaMaskProvider(injected)).toBe(metamask);
    expect(resolveMetaMaskProvider(phantom)).toBeNull();
  });

  it("connectMetaMaskE2eStub toggles lab addresses", () => {
    const first = connectMetaMaskE2eStub(null);
    expect(first.address).toMatch(/^0x1111/);
    expect(first.chainId).toBe(31337);
    const second = connectMetaMaskE2eStub(first.address);
    expect(second.address).toMatch(/^0x3333/);
  });

  it("connectMetaMask reads accounts and chainId", async () => {
    const provider = mockProvider({
      eth_requestAccounts: ["0xAbc"],
      eth_chainId: "0xaa36a7",
    });
    const conn = await connectMetaMask(provider);
    expect(conn.address).toBe("0xAbc");
    expect(conn.chainId).toBe(11155111);
  });

  it("ensureEthNetwork switches when needed", async () => {
    const provider = mockProvider({
      wallet_switchEthereumChain: null,
      eth_chainId: "0xaa36a7",
    });
    await expect(ensureEthNetwork(11155111, provider)).resolves.toBe(11155111);
  });

  it("connectMetaMaskOnExpectedNetwork skips switch when already on chain", async () => {
    const provider = mockProvider({
      eth_requestAccounts: ["0xAbc"],
      eth_chainId: "0xaa36a7",
    });
    const conn = await connectMetaMaskOnExpectedNetwork(11155111, provider);
    expect(conn.chainId).toBe(11155111);
    expect(provider.request).toHaveBeenCalledTimes(2);
  });
});

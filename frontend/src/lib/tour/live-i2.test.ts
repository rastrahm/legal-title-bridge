import { beforeEach, describe, expect, it, vi } from "vitest";

const { circulating, getTokenSupply, readOnChainAssetDetail } = vi.hoisted(() => ({
  circulating: vi.fn(),
  getTokenSupply: vi.fn(),
  readOnChainAssetDetail: vi.fn(),
}));

vi.mock("@/lib/addresses", () => ({
  resolveAddresses: () => ({
    titleRegistry: "0x27fE06348f6937f0f980790EC6963633f2D22F2a",
    attestationRegistry: "0x29Ac990fBc054afab565c0270Ae324e48D70603a",
  }),
}));

vi.mock("@/lib/contracts/registry-read", () => ({
  readAssetCirculating: circulating,
  readOnChainAssetDetail,
}));

vi.mock("@solana/web3.js", () => ({
  Connection: class {
    getTokenSupply = getTokenSupply;
  },
  PublicKey: class {
    constructor(public value: string) {}
  },
}));

vi.mock("@/lib/solana/config", () => ({
  DEVNET_TITLE_MINT: { toBase58: () => "mint" },
  solanaRpcUrl: () => "https://api.devnet.solana.com",
}));

import { readLiveBridgeI2 } from "./live-i2";

describe("readLiveBridgeI2", () => {
  beforeEach(() => {
    circulating.mockReset();
    getTokenSupply.mockReset();
    readOnChainAssetDetail.mockReset();
  });

  it("reads circulating and mint supply without the explorer detail path", async () => {
    circulating.mockResolvedValue("5000");
    getTokenSupply.mockResolvedValue({ value: { amount: "5000" } });

    await expect(readLiveBridgeI2()).resolves.toEqual({
      ethCirculating: "5000",
      solIssued: "5000",
    });
    expect(readOnChainAssetDetail).not.toHaveBeenCalled();
    expect(circulating).toHaveBeenCalledOnce();
    expect(getTokenSupply).toHaveBeenCalledOnce();
  });
});

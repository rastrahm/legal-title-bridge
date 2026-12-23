import { describe, expect, it, vi } from "vitest";

import {
  connectPhantom,
  connectPhantomE2eStub,
  type PhantomProvider,
} from "./solana";
import { SEPOLIA_DEVNET_NETWORK } from "@/lib/config/network";

describe("solana wallet helpers", () => {
  it("connectPhantomE2eStub returns lab seller", () => {
    const stub = connectPhantomE2eStub("11111111111111111111111111111111");
    expect(stub.address).toBe("seller-sol");
    expect(stub.genesisHash).toBe("11111111111111111111111111111111");
  });

  it("connectPhantom uses RPC genesis when available", async () => {
    const provider: PhantomProvider = {
      isPhantom: true,
      connect: vi.fn(async () => ({
        publicKey: { toString: () => "EDTzyw3P2wwaLu9VyFUs5EjXziCHaSXCQkbJWhDwM4x5" },
      })),
    };
    const fetchGenesis = vi.fn(async () => SEPOLIA_DEVNET_NETWORK.solanaGenesisHash);
    const conn = await connectPhantom(
      SEPOLIA_DEVNET_NETWORK.solanaGenesisHash,
      "sepolia-devnet",
      provider,
      fetchGenesis,
    );
    expect(conn.address).toMatch(/^EDTzyw/);
    expect(conn.genesisHash).toBe(SEPOLIA_DEVNET_NETWORK.solanaGenesisHash);
    expect(fetchGenesis).toHaveBeenCalled();
  });

  it("connectPhantom falls back to expected genesis on RPC failure", async () => {
    const provider: PhantomProvider = {
      connect: vi.fn(async () => ({
        publicKey: { toString: () => "SomeSolAddress111111111111111111111111111" },
      })),
    };
    const fetchGenesis = vi.fn(async () => {
      throw new Error("rpc down");
    });
    const conn = await connectPhantom(
      SEPOLIA_DEVNET_NETWORK.solanaGenesisHash,
      "sepolia-devnet",
      provider,
      fetchGenesis,
    );
    expect(conn.genesisHash).toBe(SEPOLIA_DEVNET_NETWORK.solanaGenesisHash);
  });
});

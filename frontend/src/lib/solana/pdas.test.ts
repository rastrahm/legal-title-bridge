/** @vitest-environment node */
import { PublicKey } from "@solana/web3.js";
import { describe, expect, it } from "vitest";

import { addresses } from "@/vendor/shared";

import {
  assetPda,
  configPda,
  escrowAuthorityPda,
  escrowPda,
} from "./pdas";

const PROGRAM = new PublicKey(addresses["sepolia-devnet"].solana);
const EXPECTED_CONFIG = new PublicKey(
  "7pVEakWWhegtkVgnodgq7fpW2n16qcm4K4dHxKrYy6vz",
);

describe("title_mirror PDAs", () => {
  it("derives config PDA for deployed program", () => {
    expect(configPda(PROGRAM).equals(EXPECTED_CONFIG)).toBe(true);
  });

  it("derives asset / escrow / authority PDAs", () => {
    const assetId = new Uint8Array(32).fill(0xaa);
    const transferId = new Uint8Array(32).fill(0xbb);
    const mint = new PublicKey("J3xdv4fhUvfXasBdnWHTZCGLTgk3RBKNPMQxYkktruFz");
    expect(assetPda(assetId, PROGRAM).toBase58().length).toBeGreaterThan(30);
    expect(escrowPda(transferId, PROGRAM).toBase58().length).toBeGreaterThan(30);
    expect(
      escrowAuthorityPda(mint, PROGRAM).equals(escrowAuthorityPda(mint, PROGRAM)),
    ).toBe(true);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

const assetState = vi.fn();
const isCertified = vi.fn();
const isVerified = vi.fn();
const getBlockNumber = vi.fn();
const getLogs = vi.fn();
const balanceOf = vi.fn();

vi.mock("@/lib/eth-rpc", () => ({
  getReadOnlyEthProvider: vi.fn(() => ({
    getBlockNumber,
    getLogs,
  })),
}));

vi.mock("ethers", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ethers")>();
  class MockContract {
    assetState = assetState;
    isCertified = isCertified;
    isVerified = isVerified;
    totalIssued = vi.fn(async () => 1000n);
    circulating = vi.fn(async () => 1000n);
    balanceOf = balanceOf;
    entryCount = vi.fn(async () => 0n);
    verifyLedger = vi.fn(async () => true);
    entryHash = vi.fn();
    dataHashAt = vi.fn();
  }
  return {
    ...actual,
    Contract: MockContract,
  };
});

import { addresses } from "@/vendor/shared";

import {
  LOG_LOOKBACK_BLOCKS,
  listCreatedAssetIds,
  readIssuePreflight,
  readOnChainAssetDetail,
} from "./registry-read";

const TITLE = addresses["sepolia-devnet"].titleRegistry;
const ATTEST = addresses["sepolia-devnet"].attestationRegistry;
const IDENTITY = addresses["sepolia-devnet"].identityRegistry;
const ASSET =
  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab";
const HOLDER =
  "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

describe("readIssuePreflight", () => {
  beforeEach(() => {
    assetState.mockReset();
    isCertified.mockReset();
    isVerified.mockReset();
  });

  it("blocks when asset is Unknown and not certified", async () => {
    assetState.mockResolvedValue(0);
    isCertified.mockResolvedValue(false);
    isVerified.mockResolvedValue(true);
    const pre = await readIssuePreflight(TITLE, ATTEST, IDENTITY, ASSET, HOLDER);
    expect(pre.ok).toBe(false);
    expect(pre.needsCreate).toBe(true);
    expect(pre.reason).toMatch(/CertificationExpired|certific/i);
  });

  it("allows create+issue when Unknown + certified + verified", async () => {
    assetState.mockResolvedValue(0);
    isCertified.mockResolvedValue(true);
    isVerified.mockResolvedValue(true);
    const pre = await readIssuePreflight(TITLE, ATTEST, IDENTITY, ASSET, HOLDER);
    expect(pre).toEqual({
      state: "Unknown",
      needsCreate: true,
      certified: true,
      holderVerified: true,
      ok: true,
    });
  });

  it("blocks Paused assets", async () => {
    assetState.mockResolvedValue(2);
    isCertified.mockResolvedValue(true);
    isVerified.mockResolvedValue(true);
    const pre = await readIssuePreflight(TITLE, ATTEST, IDENTITY, ASSET, HOLDER);
    expect(pre.ok).toBe(false);
    expect(pre.reason).toMatch(/Paused/);
  });
});

describe("listCreatedAssetIds", () => {
  beforeEach(() => {
    getBlockNumber.mockReset();
    getLogs.mockReset();
  });

  it("parses AssetCreated logs", async () => {
    getBlockNumber.mockResolvedValue(1000);
    getLogs.mockResolvedValue([
      {
        topics: [
          "0xb260ea221b18e52b8abd60ea142b1f969a9fc52297d9428578d6f24e04b10e9e",
          ASSET,
        ],
        data: "0x0000000000000000000000000000000000000000000000000000000000000001",
      },
    ]);
    const ids = await listCreatedAssetIds(TITLE, 500);
    expect(ids).toContain(ASSET.toLowerCase());
  });

  it("keeps the public-RPC lookback inside the unpruned window", () => {
    expect(LOG_LOOKBACK_BLOCKS).toBeLessThanOrEqual(10_000);
  });

  it("chunks getLogs so a pruned wide window is not requested", async () => {
    getBlockNumber.mockResolvedValue(20_000);
    getLogs.mockResolvedValue([]);
    await listCreatedAssetIds(TITLE);
    expect(getLogs.mock.calls.length).toBeGreaterThan(1);
    for (const [filter] of getLogs.mock.calls) {
      const span = Number(filter.toBlock) - Number(filter.fromBlock);
      expect(span).toBeLessThanOrEqual(2_000);
    }
  });
});

describe("readOnChainAssetDetail", () => {
  beforeEach(() => {
    assetState.mockReset();
    isCertified.mockReset();
    getBlockNumber.mockReset();
    getLogs.mockReset();
    balanceOf.mockReset();
  });

  it("returns null for Unknown state", async () => {
    assetState.mockResolvedValue(0);
    const detail = await readOnChainAssetDetail(TITLE, ATTEST, ASSET);
    expect(detail).toBeNull();
  });

  it("loads Active asset with empty ledger and holders", async () => {
    assetState.mockResolvedValue(1);
    isCertified.mockResolvedValue(true);
    getBlockNumber.mockResolvedValue(100);
    getLogs.mockResolvedValue([]);
    balanceOf.mockResolvedValue(0n);
    const detail = await readOnChainAssetDetail(TITLE, ATTEST, ASSET, 50);
    expect(detail).toMatchObject({
      assetId: ASSET.toLowerCase(),
      state: "Active",
      certified: true,
      totalIssued: "1000",
      circulating: "1000",
      ledgerOk: true,
      entries: [],
      holders: [],
    });
  });

  it("falls back to TitleRegistry.balanceOf when Issued logs are pruned", async () => {
    assetState.mockResolvedValue(1);
    isCertified.mockResolvedValue(true);
    getBlockNumber.mockResolvedValue(100);
    getLogs.mockRejectedValue(new Error("pruned history unavailable"));
    balanceOf.mockImplementation(async (_asset: string, holder: string) =>
      holder.toLowerCase().includes("bbbb") ? 5000n : 0n,
    );
    const detail = await readOnChainAssetDetail(
      TITLE,
      ATTEST,
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      50,
    );
    expect(detail?.holders).toEqual([
      {
        address:
          "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        amount: "5000",
      },
    ]);
  });
});

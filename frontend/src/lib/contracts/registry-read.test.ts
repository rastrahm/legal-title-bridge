import { Interface } from "ethers";
import { beforeEach, describe, expect, it, vi } from "vitest";

const assetState = vi.fn();
const isCertified = vi.fn();
const isVerified = vi.fn();
const getBlockNumber = vi.fn();
const getLogs = vi.fn();
const balanceOf = vi.fn();
const circulating = vi.fn(async () => 1000n);
const totalIssued = vi.fn(async () => 1000n);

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
    totalIssued = totalIssued;
    circulating = circulating;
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
  TITLE_REGISTRY_V2_DEPLOY_BLOCK,
  listCreatedAssetIds,
  readIssuePreflight,
  readOnChainAssetDetail,
} from "./registry-read";

const TITLE = addresses["sepolia-devnet"].titleRegistry;
const ATTEST = addresses["sepolia-devnet"].attestationRegistry;
const IDENTITY = addresses["sepolia-devnet"].identityRegistry;
const ASSET =
  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab";
const LAB_ASSET =
  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const HOLDER =
  "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const SELLER =
  "0x9ab4d66101876187d52895f554192be94efe94bd151ef02b71bed55a8bb81fd6";
const BUYER =
  "0xef3a9b41ba931e94a9d0c499e7c4d9aa541351dc134f85130ce8e216401ca9bb";
const ZERO =
  "0x0000000000000000000000000000000000000000000000000000000000000000";

const titleEvents = new Interface([
  "event Issued(bytes32 indexed assetId, bytes32 indexed to, uint256 amount, bytes32 entryHash)",
  "event TransferRequestRegistered(bytes32 indexed transferId, bytes32 indexed assetId, bytes32 seller, bytes32 buyer, uint256 amount, uint64 deadline)",
]);

function issuedLog(assetId: string, to: string, amount: bigint) {
  const encoded = titleEvents.encodeEventLog("Issued", [
    assetId,
    to,
    amount,
    ZERO,
  ]);
  return { topics: encoded.topics, data: encoded.data };
}

function transferLog(
  assetId: string,
  seller: string,
  buyer: string,
  amount: bigint,
) {
  const encoded = titleEvents.encodeEventLog("TransferRequestRegistered", [
    ZERO,
    assetId,
    seller,
    buyer,
    amount,
    1n,
  ]);
  return { topics: encoded.topics, data: encoded.data };
}

function topic0(filter: { topics?: Array<string | null> }): string {
  return String(filter.topics?.[0] ?? "").toLowerCase();
}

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

  it("keeps the local lookback inside the unpruned window", () => {
    expect(LOG_LOOKBACK_BLOCKS).toBeLessThanOrEqual(10_000);
  });

  it("starts Sepolia scans at the TitleRegistry v2 deploy block", async () => {
    getBlockNumber.mockResolvedValue(TITLE_REGISTRY_V2_DEPLOY_BLOCK + 2_500);
    getLogs.mockResolvedValue([]);
    await listCreatedAssetIds(TITLE);
    expect(getLogs.mock.calls.length).toBeGreaterThan(0);
    expect(Number(getLogs.mock.calls[0][0].fromBlock)).toBe(
      TITLE_REGISTRY_V2_DEPLOY_BLOCK,
    );
  });

  it("chunks getLogs so a pruned wide window is not requested", async () => {
    getBlockNumber.mockResolvedValue(TITLE_REGISTRY_V2_DEPLOY_BLOCK + 5_000);
    getLogs.mockResolvedValue([]);
    await listCreatedAssetIds(TITLE);
    expect(getLogs.mock.calls.length).toBeGreaterThan(1);
    for (const [filter] of getLogs.mock.calls) {
      const span = Number(filter.toBlock) - Number(filter.fromBlock);
      expect(span).toBeLessThanOrEqual(2_000);
      expect(Number(filter.fromBlock)).toBeGreaterThanOrEqual(
        TITLE_REGISTRY_V2_DEPLOY_BLOCK,
      );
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
    circulating.mockReset();
    totalIssued.mockReset();
    circulating.mockResolvedValue(1000n);
    totalIssued.mockResolvedValue(1000n);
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

  it("reads balanceOf after Issued 2000 and a later sale of 5", async () => {
    assetState.mockResolvedValue(1);
    isCertified.mockResolvedValue(true);
    totalIssued.mockResolvedValue(2000n);
    circulating.mockResolvedValue(2000n);
    getBlockNumber.mockResolvedValue(TITLE_REGISTRY_V2_DEPLOY_BLOCK + 900);
    const issuedTopic = titleEvents.getEvent("Issued")!.topicHash.toLowerCase();
    const transferTopic = titleEvents
      .getEvent("TransferRequestRegistered")!
      .topicHash.toLowerCase();
    getLogs.mockImplementation(async (filter: { topics?: Array<string | null> }) => {
      if (topic0(filter) === issuedTopic) {
        return [issuedLog(LAB_ASSET, SELLER, 2000n)];
      }
      if (topic0(filter) === transferTopic) {
        return [transferLog(LAB_ASSET, SELLER, BUYER, 5n)];
      }
      return [];
    });
    balanceOf.mockImplementation(async (_asset: string, holder: string) => {
      const id = holder.toLowerCase();
      if (id === SELLER) return 1995n;
      if (id === BUYER) return 5n;
      return 0n;
    });

    const detail = await readOnChainAssetDetail(TITLE, ATTEST, LAB_ASSET);
    expect(detail?.holders).toEqual([
      { address: SELLER, amount: "1995" },
      { address: BUYER, amount: "5" },
    ]);
    const sum = (detail?.holders ?? []).reduce(
      (acc, row) => acc + BigInt(row.amount),
      0n,
    );
    expect(sum.toString()).toBe(detail?.circulating);
  });

  it("omits a candidate holder whose balanceOf is zero", async () => {
    assetState.mockResolvedValue(1);
    isCertified.mockResolvedValue(true);
    totalIssued.mockResolvedValue(2000n);
    circulating.mockResolvedValue(2000n);
    getBlockNumber.mockResolvedValue(TITLE_REGISTRY_V2_DEPLOY_BLOCK + 900);
    const issuedTopic = titleEvents.getEvent("Issued")!.topicHash.toLowerCase();
    const transferTopic = titleEvents
      .getEvent("TransferRequestRegistered")!
      .topicHash.toLowerCase();
    getLogs.mockImplementation(async (filter: { topics?: Array<string | null> }) => {
      if (topic0(filter) === issuedTopic) {
        return [
          issuedLog(LAB_ASSET, SELLER, 2000n),
          issuedLog(LAB_ASSET, HOLDER, 0n),
        ];
      }
      if (topic0(filter) === transferTopic) {
        return [transferLog(LAB_ASSET, SELLER, BUYER, 5n)];
      }
      return [];
    });
    balanceOf.mockImplementation(async (_asset: string, holder: string) => {
      const id = holder.toLowerCase();
      if (id === SELLER) return 1995n;
      if (id === BUYER) return 5n;
      return 0n;
    });

    const detail = await readOnChainAssetDetail(TITLE, ATTEST, LAB_ASSET);
    expect(detail?.holders.map((row) => row.address)).toEqual([SELLER, BUYER]);
    expect(detail?.holders.some((row) => row.address === HOLDER)).toBe(false);
  });

  it("falls back to published lab holders and balanceOf when logs fail", async () => {
    assetState.mockResolvedValue(1);
    isCertified.mockResolvedValue(true);
    totalIssued.mockResolvedValue(2000n);
    circulating.mockResolvedValue(2000n);
    getBlockNumber.mockResolvedValue(TITLE_REGISTRY_V2_DEPLOY_BLOCK + 900);
    getLogs.mockRejectedValue(new Error("pruned history unavailable"));
    balanceOf.mockImplementation(async (_asset: string, holder: string) => {
      const id = holder.toLowerCase();
      if (id === SELLER) return 1995n;
      if (id === BUYER) return 5n;
      return 0n;
    });
    const detail = await readOnChainAssetDetail(TITLE, ATTEST, LAB_ASSET, 50);
    expect(detail?.holders).toEqual([
      { address: SELLER, amount: "1995" },
      { address: BUYER, amount: "5" },
    ]);
    expect(
      detail?.holders.some((row) => row.address.includes("bbbb")),
    ).toBe(false);
  });
});

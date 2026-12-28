/**
 * Read-only TitleRegistry + AttestationRegistry views for the explorer.
 */

import { Contract, Interface, type Log, type Provider } from "ethers";

import { getReadOnlyEthProvider } from "@/lib/eth-rpc";

/** AssetState enum mirrored from TitleRegistry. */
export type OnChainAssetState =
  | "Unknown"
  | "Active"
  | "Paused"
  | "Frozen";

const STATE_NAMES: OnChainAssetState[] = [
  "Unknown",
  "Active",
  "Paused",
  "Frozen",
];

const TITLE_READ_ABI = [
  "function assetState(bytes32 assetId) view returns (uint8)",
  "function totalIssued(bytes32 assetId) view returns (uint256)",
  "function totalRedeemed(bytes32 assetId) view returns (uint256)",
  "function circulating(bytes32 assetId) view returns (uint256)",
  "function balanceOf(bytes32 assetId, bytes32 holder) view returns (uint256)",
  "function entryCount(bytes32 assetId) view returns (uint256)",
  "function entryHash(bytes32 assetId, uint256 index) view returns (bytes32)",
  "function dataHashAt(bytes32 assetId, uint256 index) view returns (bytes32)",
  "function verifyLedger(bytes32 assetId) view returns (bool)",
  "event AssetCreated(bytes32 indexed assetId, uint8 state)",
  "event Issued(bytes32 indexed assetId, bytes32 indexed to, uint256 amount, bytes32 entryHash)",
  "event TransferRequestRegistered(bytes32 indexed transferId, bytes32 indexed assetId, bytes32 seller, bytes32 buyer, uint256 amount, uint64 deadline)",
] as const;

const ATTEST_READ_ABI = [
  "function isCertified(bytes32 assetId) view returns (bool)",
] as const;

const IDENTITY_READ_ABI = [
  "function isVerified(bytes32 holder) view returns (bool)",
] as const;

const titleIface = new Interface(TITLE_READ_ABI);

/** Public RPC eth_getLogs window used only below the Sepolia v2 deploy height. */
export const LOG_LOOKBACK_BLOCKS = 8_000;

/** Inclusive eth_getLogs chunk. Keep well under pruned-history limits. */
export const LOG_CHUNK_BLOCKS = 2_000;

/**
 * TitleRegistry v2 deployment block on Sepolia
 * (tx 0xf556d3e74bbeba5ddbcc70f9a9eef1d2598d2abb7882dfa8c8840298bf751502).
 * Beside shared/deployments/sepolia-devnet.json so explorer logs cover Issued
 * and TransferRequestRegistered after the 8_000-block lookback expires.
 */
export const TITLE_REGISTRY_V2_DEPLOY_BLOCK = 12_430_073;

/** Published lab lot seller (Phantom BQuihf…). Verified on IdentityRegistry v2. */
export const PUBLISHED_LOT_SELLER =
  "0x9ab4d66101876187d52895f554192be94efe94bd151ef02b71bed55a8bb81fd6";

/** Published lab lot buyer (Phantom H6rGkk…). Verified on IdentityRegistry v2. */
export const PUBLISHED_LOT_BUYER =
  "0xef3a9b41ba931e94a9d0c499e7c4d9aa541351dc134f85130ce8e216401ca9bb";

/**
 * Fallback TitleRegistry holder ids when log reads fail.
 * Published lab holders of lot 0xaaa…; balances still come from balanceOf.
 */
export const LAB_TITLE_HOLDERS = [
  PUBLISHED_LOT_SELLER,
  PUBLISHED_LOT_BUYER,
] as const;

export interface OnChainAssetSummary {
  assetId: string;
  state: OnChainAssetState;
  source: "onchain";
}

export interface OnChainAssetDetail {
  assetId: string;
  state: OnChainAssetState;
  certified: boolean;
  totalIssued: string;
  circulating: string;
  ledgerOk: boolean;
  entries: Array<{ prevHash: string; data: string; entryHash: string }>;
  holders: Array<{ address: string; amount: string }>;
}

export interface IssuePreflight {
  state: OnChainAssetState;
  needsCreate: boolean;
  certified: boolean;
  holderVerified: boolean;
  ok: boolean;
  reason?: string;
}

function stateFromUint(n: number): OnChainAssetState {
  return STATE_NAMES[n] ?? "Unknown";
}

/**
 * Read assetState(assetId).
 */
export async function readAssetState(
  titleAddress: string,
  assetId: string,
): Promise<OnChainAssetState> {
  const provider = getReadOnlyEthProvider();
  const titles = new Contract(titleAddress, TITLE_READ_ABI, provider);
  const raw = Number(await titles.assetState(assetId));
  return stateFromUint(raw);
}

/**
 * Preflight checks before createAsset + issue (no wallet tx).
 * Prefer a wallet/BrowserProvider when available (public RPCs can hang in-browser).
 */
export async function readIssuePreflight(
  titleAddress: string,
  attestationAddress: string,
  identityAddress: string,
  assetId: string,
  toHolder: string,
  provider?: Provider,
): Promise<IssuePreflight> {
  const p = provider ?? getReadOnlyEthProvider();
  const titles = new Contract(titleAddress, TITLE_READ_ABI, p);
  const attest = new Contract(attestationAddress, ATTEST_READ_ABI, p);
  const identity = new Contract(identityAddress, IDENTITY_READ_ABI, p);

  const [stateRaw, certified, holderVerified] = await Promise.all([
    titles.assetState(assetId) as Promise<bigint | number>,
    attest.isCertified(assetId) as Promise<boolean>,
    identity.isVerified(toHolder) as Promise<boolean>,
  ]);
  const state = stateFromUint(Number(stateRaw));
  const needsCreate = state === "Unknown";

  if (state === "Paused" || state === "Frozen") {
    return {
      state,
      needsCreate: false,
      certified,
      holderVerified,
      ok: false,
      reason: `AssetNotActive: el lote está ${state}; no se puede emitir.`,
    };
  }
  if (!certified) {
    return {
      state,
      needsCreate,
      certified,
      holderVerified,
      ok: false,
      reason:
        "CertificationExpired: certificá existencia + registral (quórum) para este assetId antes de emitir.",
    };
  }
  if (!holderVerified) {
    return {
      state,
      needsCreate,
      certified,
      holderVerified,
      ok: false,
      reason:
        "NotVerified: el holder destinatario no está verificado en IdentityRegistry.",
    };
  }
  return {
    state,
    needsCreate,
    certified,
    holderVerified,
    ok: true,
  };
}

/**
 * List assetIds seen via AssetCreated in the recent log window.
 */
export async function listCreatedAssetIds(
  titleAddress: string,
  lookback = LOG_LOOKBACK_BLOCKS,
): Promise<string[]> {
  const provider = getReadOnlyEthProvider();
  const latest = await provider.getBlockNumber();
  const fromBlock = logScanFromBlock(latest, lookback);
  const topic = titleIface.getEvent("AssetCreated")!.topicHash;
  const logs = await getLogsChunked(provider, {
    address: titleAddress,
    fromBlock,
    toBlock: latest,
    topics: [topic],
  });
  const ids = new Set<string>();
  for (const log of logs) {
    const parsed = titleIface.parseLog({
      topics: log.topics as string[],
      data: log.data,
    });
    if (parsed?.args?.assetId) {
      ids.add(String(parsed.args.assetId).toLowerCase());
    }
  }
  return [...ids];
}

/**
 * Fast I2 read: circulating supply only. No holder ledger and no log scan.
 */
export async function readAssetCirculating(
  titleAddress: string,
  assetId: string,
): Promise<string> {
  const provider = getReadOnlyEthProvider();
  const titles = new Contract(titleAddress, TITLE_READ_ABI, provider);
  const circulating = (await titles.circulating(assetId)) as bigint;
  return circulating.toString();
}

/**
 * Load explorer detail for one asset (state, cert, ledger, holders from balanceOf).
 */
export async function readOnChainAssetDetail(
  titleAddress: string,
  attestationAddress: string,
  assetId: string,
  lookback = LOG_LOOKBACK_BLOCKS,
): Promise<OnChainAssetDetail | null> {
  const provider = getReadOnlyEthProvider();
  const titles = new Contract(titleAddress, TITLE_READ_ABI, provider);
  const attest = new Contract(attestationAddress, ATTEST_READ_ABI, provider);

  const stateRaw = Number(await titles.assetState(assetId));
  const state = stateFromUint(stateRaw);
  if (state === "Unknown") {
    return null;
  }

  const [certified, totalIssued, circulating, count, ledgerOk] =
    await Promise.all([
      attest.isCertified(assetId) as Promise<boolean>,
      titles.totalIssued(assetId) as Promise<bigint>,
      titles.circulating(assetId) as Promise<bigint>,
      titles.entryCount(assetId) as Promise<bigint>,
      titles.verifyLedger(assetId) as Promise<boolean>,
    ]);

  const n = Number(count);
  const entries: OnChainAssetDetail["entries"] = [];
  let prev =
    "0x0000000000000000000000000000000000000000000000000000000000000000";
  for (let i = 0; i < n; i++) {
    const [entryHash, dataHash] = await Promise.all([
      titles.entryHash(assetId, i) as Promise<string>,
      titles.dataHashAt(assetId, i) as Promise<string>,
    ]);
    entries.push({
      prevHash: prev,
      data: dataHash,
      entryHash,
    });
    prev = entryHash;
  }

  const holders = await readHoldersFromChain(
    provider,
    titles,
    titleAddress,
    assetId,
    lookback,
  );

  return {
    assetId: assetId.toLowerCase(),
    state,
    certified,
    totalIssued: totalIssued.toString(),
    circulating: circulating.toString(),
    ledgerOk,
    entries,
    holders,
  };
}

/**
 * First block scanned for TitleRegistry logs.
 * Sepolia heights pin the v2 deploy block; local/test heights keep lookback.
 */
function logScanFromBlock(latest: number, lookback: number): number {
  if (latest >= TITLE_REGISTRY_V2_DEPLOY_BLOCK) {
    return TITLE_REGISTRY_V2_DEPLOY_BLOCK;
  }
  return Math.max(0, latest - lookback);
}

function assetTopicOf(assetId: string): string {
  return "0x" + assetId.replace(/^0x/i, "").toLowerCase().padStart(64, "0");
}

async function getLogsChunked(
  provider: ReturnType<typeof getReadOnlyEthProvider>,
  filter: {
    address: string;
    fromBlock: number;
    toBlock: number;
    topics: Array<string | null>;
  },
): Promise<Log[]> {
  const logs: Log[] = [];
  for (
    let start = filter.fromBlock;
    start <= filter.toBlock;
    start += LOG_CHUNK_BLOCKS
  ) {
    const end = Math.min(filter.toBlock, start + LOG_CHUNK_BLOCKS - 1);
    const chunk = await provider.getLogs({
      address: filter.address,
      fromBlock: start,
      toBlock: end,
      topics: filter.topics,
    });
    logs.push(...chunk);
  }
  return logs;
}

async function readHoldersFromBalanceOf(
  titles: Contract,
  assetId: string,
  candidates: Iterable<string>,
): Promise<Array<{ address: string; amount: string }>> {
  const holders: Array<{ address: string; amount: string }> = [];
  const seen = new Set<string>();
  for (const raw of candidates) {
    const holder = raw.toLowerCase();
    if (seen.has(holder)) continue;
    seen.add(holder);
    const amount = (await titles.balanceOf(assetId, holder)) as bigint;
    if (amount > 0n) {
      holders.push({ address: holder, amount: amount.toString() });
    }
  }
  return holders;
}

function collectHolderCandidates(
  issuedLogs: Log[],
  transferLogs: Log[],
): string[] {
  const candidates: string[] = [];
  const seen = new Set<string>();
  const add = (value: unknown) => {
    const id = String(value).toLowerCase();
    if (!id || seen.has(id)) return;
    seen.add(id);
    candidates.push(id);
  };

  for (const log of issuedLogs) {
    const parsed = titleIface.parseLog({
      topics: log.topics as string[],
      data: log.data,
    });
    if (!parsed) continue;
    add(parsed.args.to);
  }
  for (const log of transferLogs) {
    const parsed = titleIface.parseLog({
      topics: log.topics as string[],
      data: log.data,
    });
    if (!parsed) continue;
    add(parsed.args.seller);
    add(parsed.args.buyer);
  }
  return candidates;
}

/**
 * Discover holders from Issued.to and TransferRequestRegistered seller/buyer,
 * then read TitleRegistry.balanceOf. Logs are not treated as balances.
 */
async function readHoldersFromChain(
  provider: ReturnType<typeof getReadOnlyEthProvider>,
  titles: Contract,
  titleAddress: string,
  assetId: string,
  lookback: number,
): Promise<Array<{ address: string; amount: string }>> {
  const latest = await provider.getBlockNumber();
  const fromBlock = logScanFromBlock(latest, lookback);
  const issuedTopic = titleIface.getEvent("Issued")!.topicHash;
  const transferTopic = titleIface.getEvent("TransferRequestRegistered")!.topicHash;
  const assetTopic = assetTopicOf(assetId);
  let issuedLogs: Log[] = [];
  let transferLogs: Log[] = [];
  try {
    issuedLogs = await getLogsChunked(provider, {
      address: titleAddress,
      fromBlock,
      toBlock: latest,
      topics: [issuedTopic, assetTopic],
    });
    // TransferRequestRegistered indexes assetId as topic 2 (topic 1 is transferId).
    transferLogs = await getLogsChunked(provider, {
      address: titleAddress,
      fromBlock,
      toBlock: latest,
      topics: [transferTopic, null, assetTopic],
    });
  } catch {
    return readHoldersFromBalanceOf(titles, assetId, LAB_TITLE_HOLDERS);
  }

  const candidates = collectHolderCandidates(issuedLogs, transferLogs);
  if (candidates.length === 0) {
    return readHoldersFromBalanceOf(titles, assetId, LAB_TITLE_HOLDERS);
  }
  return readHoldersFromBalanceOf(titles, assetId, candidates);
}

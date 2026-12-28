/**
 * Read-only I2 snapshot for the status endpoint.
 * Uses plain JSON-RPC reads only: no keys, no signing, no transactions.
 */

import { id as keccakId } from 'ethers';

import { buildReconcileReport } from './reconciler.ts';

export interface I2SnapshotConfig {
  ethRpcUrl: string;
  solRpcUrl: string;
  titleRegistry: string;
  assetId: string;
  mint: string;
  timeoutMs?: number;
}

export interface PublishedI2Snapshot {
  i2Ok: boolean;
  ethCirculating: string;
  solIssued: string;
  divergences: unknown[];
  assetId: string;
  /** ISO-8601 UTC time when both reads completed. */
  readAt: string;
}

const CIRCULATING_SELECTOR = keccakId('circulating(bytes32)').slice(0, 10);

async function rpc(
  url: string,
  method: string,
  params: unknown[],
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<unknown> {
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`${method} HTTP ${res.status}`);
  const body = (await res.json()) as { result?: unknown; error?: unknown };
  if (body.error !== undefined || body.result === undefined || body.result === null) {
    throw new Error(`${method} returned no result`);
  }
  return body.result;
}

function parseEthUint(value: unknown): bigint {
  if (typeof value !== 'string' || !/^0x[0-9a-fA-F]{64}$/.test(value)) {
    throw new Error('invalid circulating response');
  }
  return BigInt(value);
}

function parseSolSupply(value: unknown): bigint {
  const amount = (value as { value?: { amount?: unknown } }).value?.amount;
  if (typeof amount !== 'string' || !/^\d+$/.test(amount)) {
    throw new Error('invalid token supply response');
  }
  return BigInt(amount);
}

/** Read both supplies and run them through the reconciler. */
export async function readI2Snapshot(
  config: I2SnapshotConfig,
  fetchImpl: typeof fetch = fetch,
  now: () => Date = () => new Date(),
): Promise<PublishedI2Snapshot> {
  const timeoutMs = config.timeoutMs ?? 10_000;
  const data = `${CIRCULATING_SELECTOR}${config.assetId.slice(2).toLowerCase()}`;
  const [eth, sol] = await Promise.all([
    rpc(config.ethRpcUrl, 'eth_call', [{ to: config.titleRegistry, data }, 'latest'], timeoutMs, fetchImpl),
    rpc(config.solRpcUrl, 'getTokenSupply', [config.mint, { commitment: 'confirmed' }], timeoutMs, fetchImpl),
  ]);
  const report = buildReconcileReport(
    { ethCirculating: parseEthUint(eth), solIssued: parseSolSupply(sol) },
    [],
  );
  return {
    i2Ok: report.i2Ok,
    ethCirculating: report.ethCirculating.toString(),
    solIssued: report.solIssued.toString(),
    divergences: report.divergences,
    assetId: config.assetId,
    readAt: now().toISOString(),
  };
}

export interface I2SnapshotPoller {
  current: () => PublishedI2Snapshot | null;
  refresh: () => Promise<void>;
  stop: () => void;
}

/**
 * Refresh the snapshot on an interval. A failed read clears the published
 * snapshot so /status never presents stale data as current.
 */
export function startI2SnapshotPoller(
  read: () => Promise<PublishedI2Snapshot>,
  intervalMs: number,
  onError: (err: unknown) => void = () => undefined,
): I2SnapshotPoller {
  let snapshot: PublishedI2Snapshot | null = null;
  let running = false;
  const refresh = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      snapshot = await read();
    } catch (err) {
      snapshot = null;
      onError(err);
    } finally {
      running = false;
    }
  };
  void refresh();
  const timer = setInterval(() => void refresh(), intervalMs);
  timer.unref();
  return { current: () => snapshot, refresh, stop: () => clearInterval(timer) };
}

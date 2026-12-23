/**
 * Phantom (window.solana) connect + genesis check (W2).
 */

import { getActiveNetwork } from "@/lib/config/network";

export interface PhantomProvider {
  isPhantom?: boolean;
  publicKey?: { toString(): string; toBytes?(): Uint8Array } | null;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toString(): string } }>;
  disconnect?(): Promise<void>;
  on?(event: string, handler: (...args: unknown[]) => void): void;
  /** Sign a legacy Transaction (DvP co-sign flow). */
  signTransaction?<T>(transaction: T): Promise<T>;
  signAndSendTransaction?<T>(
    transaction: T,
    opts?: { skipPreflight?: boolean },
  ): Promise<{ signature: string }>;
}

export interface SolConnection {
  address: string;
  genesisHash: string;
}

/** Resolve Phantom EIP-1193-like provider from the page. */
export function getPhantom(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const sol = (window as unknown as { solana?: PhantomProvider; phantom?: { solana?: PhantomProvider } })
    .solana;
  if (sol?.isPhantom) return sol;
  const via = (window as unknown as { phantom?: { solana?: PhantomProvider } }).phantom
    ?.solana;
  return via ?? null;
}

/**
 * Fetch cluster genesis hash from a JSON-RPC endpoint.
 */
export async function fetchGenesisHash(rpcUrl: string): Promise<string> {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getGenesisHash",
      params: [],
    }),
  });
  if (!res.ok) throw new Error(`genesis RPC HTTP ${res.status}`);
  const body = (await res.json()) as { result?: string; error?: { message?: string } };
  if (!body.result) throw new Error(body.error?.message ?? "getGenesisHash failed");
  return body.result;
}

function rpcForNetwork(networkId: string): string {
  if (networkId === "sepolia-devnet") return "https://api.devnet.solana.com";
  // Local lab: no public RPC; callers should use configured genesis.
  return "";
}

/**
 * Connect Phantom and resolve genesis (RPC when possible, else configured expectation).
 */
export async function connectPhantom(
  expectedGenesis: string = getActiveNetwork().solanaGenesisHash,
  networkId: string = getActiveNetwork().networkId,
  provider: PhantomProvider | null = getPhantom(),
  fetchGenesis: (url: string) => Promise<string> = fetchGenesisHash,
): Promise<SolConnection> {
  if (!provider) {
    throw new Error("Phantom not found. Install the extension and enable Devnet.");
  }
  const { publicKey } = await provider.connect();
  const address = publicKey.toString();
  const rpc = rpcForNetwork(networkId);
  let genesisHash = expectedGenesis;
  if (rpc) {
    try {
      genesisHash = await fetchGenesis(rpc);
    } catch {
      genesisHash = expectedGenesis;
    }
  }
  return { address, genesisHash };
}

/** E2E stub: fake Sol address + local genesis placeholder. */
export function connectPhantomE2eStub(
  genesisHash: string = getActiveNetwork().solanaGenesisHash,
): SolConnection {
  return { address: "seller-sol", genesisHash };
}

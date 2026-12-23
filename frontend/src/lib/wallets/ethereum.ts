/**
 * EIP-1193 MetaMask connect + chain switch (W2).
 */

import { getActiveNetwork } from "@/lib/config/network";

export interface EthProvider {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?(event: string, handler: (...args: unknown[]) => void): void;
  removeListener?(event: string, handler: (...args: unknown[]) => void): void;
  isMetaMask?: boolean;
  isPhantom?: boolean;
  providers?: EthProvider[];
}

export interface EthConnection {
  address: string;
  chainId: number;
}

type WindowEth = {
  ethereum?: EthProvider;
};

/**
 * Prefer MetaMask when several wallets inject `window.ethereum` (Phantom often wins).
 * Never return a Phantom-only EIP-1193 provider for Eth connect.
 */
export function resolveMetaMaskProvider(
  injected: EthProvider | null | undefined,
): EthProvider | null {
  if (!injected) return null;
  const list: EthProvider[] = Array.isArray(injected.providers)
    ? injected.providers
    : [injected];
  const metamask = list.find((p) => p.isMetaMask === true && p.isPhantom !== true);
  if (metamask) return metamask;
  // Single provider that claims MetaMask
  if (injected.isMetaMask === true && injected.isPhantom !== true) return injected;
  return null;
}

export function getEthereum(): EthProvider | null {
  if (typeof window === "undefined") return null;
  const eth = (window as unknown as WindowEth).ethereum;
  return resolveMetaMaskProvider(eth ?? null);
}

function parseChainId(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw === "string") return Number.parseInt(raw, 16);
  throw new Error("invalid chainId");
}

/**
 * Ask MetaMask for accounts and current chainId.
 */
export async function connectMetaMask(
  provider: EthProvider | null = getEthereum(),
): Promise<EthConnection> {
  if (!provider) {
    throw new Error(
      "MetaMask not found (Phantom may be intercepting Ethereum). Unlock MetaMask, disable Phantom as default Eth wallet, and reload.",
    );
  }
  const accounts = (await provider.request({
    method: "eth_requestAccounts",
  })) as string[];
  const address = accounts[0];
  if (!address) throw new Error("No MetaMask account selected");
  const chainId = parseChainId(await provider.request({ method: "eth_chainId" }));
  return { address, chainId };
}

/**
 * Switch (or add) the wallet to the expected EIP-155 chain for the active network.
 */
export async function ensureEthNetwork(
  expectedChainId: number = getActiveNetwork().ethChainId,
  provider: EthProvider | null = getEthereum(),
): Promise<number> {
  if (!provider) {
    throw new Error(
      "MetaMask not found (Phantom may be intercepting Ethereum). Unlock MetaMask and reload.",
    );
  }
  const hex = `0x${expectedChainId.toString(16)}`;
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: hex }],
    });
  } catch (err: unknown) {
    const code =
      err && typeof err === "object" && "code" in err
        ? Number((err as { code: number }).code)
        : 0;
    // 4902 = chain not added
    if (code === 4902 && expectedChainId === 11155111) {
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: hex,
            chainName: "Sepolia",
            nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
            rpcUrls: ["https://rpc.sepolia.org"],
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          },
        ],
      });
    } else {
      throw err;
    }
  }
  return parseChainId(await provider.request({ method: "eth_chainId" }));
}

/**
 * Connect MetaMask and force the active network's chain (Sepolia or local).
 */
export async function connectMetaMaskOnExpectedNetwork(
  expectedChainId: number = getActiveNetwork().ethChainId,
  provider: EthProvider | null = getEthereum(),
): Promise<EthConnection> {
  const connected = await connectMetaMask(provider);
  if (connected.chainId === expectedChainId) return connected;
  const chainId = await ensureEthNetwork(expectedChainId, provider);
  return { address: connected.address, chainId };
}

/** E2E stub: fake address + local anvil chain (Playwright). */
export function connectMetaMaskE2eStub(toggleFrom?: string | null): EthConnection {
  const a = "0x1111111111111111111111111111111111111111";
  const b = "0x3333333333333333333333333333333333333333";
  const address = toggleFrom?.toLowerCase() === a.toLowerCase() ? b : a;
  return { address, chainId: 31337 };
}

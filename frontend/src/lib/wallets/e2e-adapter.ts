/**
 * In-process wallet adapters for lab / unit tests.
 * Playwright-only secrets (anvil keys) live under `frontend/e2e/` and must not
 * be imported from App Router code (C17).
 */

import type {
  EthWalletAdapter,
  EthWalletState,
  SolWalletAdapter,
  SolWalletState,
} from "./types";

export function isE2EWalletEnabled(): boolean {
  return process.env.NEXT_PUBLIC_E2E === "1";
}

/**
 * Create memory wallets. Safe for unit tests; no private keys embedded.
 */
export function createMemoryWalletAdapters(opts?: {
  ethAddress?: string;
  ethChainId?: number;
  solAddress?: string;
  solGenesisHash?: string;
}): { eth: EthWalletAdapter; sol: SolWalletAdapter } {
  let ethState: EthWalletState = {
    address: null,
    chainId: null,
    connected: false,
  };
  let solState: SolWalletState = {
    address: null,
    genesisHash: null,
    connected: false,
  };

  return {
    eth: {
      async connect() {
        ethState = {
          address:
            opts?.ethAddress ?? "0x1111111111111111111111111111111111111111",
          chainId: opts?.ethChainId ?? 31337,
          connected: true,
        };
        return ethState;
      },
      async disconnect() {
        ethState = { address: null, chainId: null, connected: false };
      },
      getState() {
        return ethState;
      },
    },
    sol: {
      async connect() {
        solState = {
          address: opts?.solAddress ?? "So11111111111111111111111111111111111111112",
          genesisHash: opts?.solGenesisHash ?? "11111111111111111111111111111111",
          connected: true,
        };
        return solState;
      },
      async disconnect() {
        solState = { address: null, genesisHash: null, connected: false };
      },
      getState() {
        return solState;
      },
    },
  };
}

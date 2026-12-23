/**
 * Wallet adapter types for Ethereum (MetaMask) and Solana (Phantom).
 */

export interface EthWalletState {
  address: string | null;
  chainId: number | null;
  connected: boolean;
}

export interface SolWalletState {
  address: string | null;
  genesisHash: string | null;
  connected: boolean;
}

export interface EthWalletAdapter {
  connect(): Promise<EthWalletState>;
  disconnect(): Promise<void>;
  getState(): EthWalletState;
}

export interface SolWalletAdapter {
  connect(): Promise<SolWalletState>;
  disconnect(): Promise<void>;
  getState(): SolWalletState;
}

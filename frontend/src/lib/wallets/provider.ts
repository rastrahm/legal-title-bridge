/**
 * ethers BrowserProvider bound to the resolved MetaMask EIP-1193 provider.
 */

import { BrowserProvider, type Eip1193Provider } from "ethers";

import { getEthereum } from "./ethereum";

/**
 * MetaMask as an ethers v6 BrowserProvider (Sepolia / local).
 */
export function getMetaMaskBrowserProvider(): BrowserProvider {
  const eth = getEthereum();
  if (!eth) {
    throw new Error(
      "MetaMask not found (Phantom may be intercepting Ethereum). Unlock MetaMask and reload.",
    );
  }
  return new BrowserProvider(eth as unknown as Eip1193Provider);
}

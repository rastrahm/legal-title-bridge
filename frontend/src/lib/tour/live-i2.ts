import { Connection } from "@solana/web3.js";

import { resolveAddresses } from "@/lib/addresses";
import { readAssetCirculating } from "@/lib/contracts/registry-read";
import { DEVNET_TITLE_MINT, solanaRpcUrl } from "@/lib/solana/config";
import { TOUR_ASSET_ID } from "@/lib/tour/evidence";

export interface LiveBridgeI2 {
  /** Ethereum TitleRegistry circulating supply, decimal string. */
  ethCirculating: string;
  /** Solana mint supply, decimal string. */
  solIssued: string;
}

/**
 * Live I2 inputs from Sepolia circulating and the Devnet mint supply.
 * Parallel single-call reads — not the explorer detail path (ledger + log scan).
 */
export async function readLiveBridgeI2(
  assetId: string = TOUR_ASSET_ID,
): Promise<LiveBridgeI2> {
  const addresses = resolveAddresses();
  const connection = new Connection(solanaRpcUrl(), "confirmed");

  const [ethCirculating, solIssued] = await Promise.all([
    readAssetCirculating(addresses.titleRegistry, assetId),
    connection
      .getTokenSupply(DEVNET_TITLE_MINT)
      .then((supply) => supply.value.amount),
  ]);

  return { ethCirculating, solIssued };
}

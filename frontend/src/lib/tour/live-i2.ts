/**
 * Live I2 reads for the visitor tour (Sepolia circulating vs Devnet mint supply).
 * Skipped in E2E; RPC failures surface as errors — never fake a green I2.
 */

import { Connection } from "@solana/web3.js";

import { resolveAddresses } from "@/lib/addresses";
import { readOnChainAssetDetail } from "@/lib/contracts/registry-read";
import { DEVNET_TITLE_MINT, solanaRpcUrl } from "@/lib/solana/config";
import { TOUR_ASSET_ID } from "@/lib/tour/evidence";

export interface LiveBridgeI2 {
  ethCirculating: string;
  solIssued: string;
  certified: boolean;
  ledgerOk: boolean;
}

/**
 * Read Ethereum circulating + Solana mint supply for the demo asset.
 */
export async function readLiveBridgeI2(
  assetId: string = TOUR_ASSET_ID,
): Promise<LiveBridgeI2> {
  const addresses = resolveAddresses();
  const detail = await readOnChainAssetDetail(
    addresses.titleRegistry,
    addresses.attestationRegistry,
    assetId,
  );
  if (!detail) {
    throw new Error("tour asset not found on TitleRegistry");
  }
  const connection = new Connection(solanaRpcUrl(), "confirmed");
  const supply = await connection.getTokenSupply(DEVNET_TITLE_MINT);
  return {
    ethCirculating: detail.circulating,
    solIssued: supply.value.amount,
    certified: detail.certified,
    ledgerOk: detail.ledgerOk,
  };
}

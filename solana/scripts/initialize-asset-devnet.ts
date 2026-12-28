/**
 * Create the title_mirror Asset PDA and its Token-2022 mint on Devnet.
 *
 * Usage (Node 22, from solana/):
 *   ANCHOR_PROVIDER_URL=https://api.devnet.solana.com ANCHOR_WALLET=... \
 *   npx tsx scripts/initialize-asset-devnet.ts
 * Optional: BRIDGE_ASSET_ID (bytes32 hex, defaults to the 0xaa…aa lab lot).
 */
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { Keypair, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

async function main() {
  const assetHex = (process.env.BRIDGE_ASSET_ID ?? `0x${"aa".repeat(32)}`).replace(/^0x/i, "");
  if (!/^[0-9a-fA-F]{64}$/.test(assetHex)) throw new Error("BRIDGE_ASSET_ID must be bytes32 hex");
  const assetId = Buffer.from(assetHex, "hex");

  const idl = JSON.parse(readFileSync(resolve(__dirname, "../target/idl/title_mirror.json"), "utf8"));
  // Public Devnet RPC can return a processed blockhash that simulation rejects.
  const envProvider = anchor.AnchorProvider.env();
  const provider = new anchor.AnchorProvider(envProvider.connection, envProvider.wallet, {
    commitment: "confirmed",
    preflightCommitment: "confirmed",
  });
  anchor.setProvider(provider);
  const program = new Program(idl, provider) as Program;
  const pda = (...seeds: Buffer[]) => PublicKey.findProgramAddressSync(seeds, program.programId)[0];

  const config = pda(Buffer.from("config"));
  const asset = pda(Buffer.from("asset"), assetId);
  if (await provider.connection.getAccountInfo(asset, "confirmed")) {
    throw new Error(`asset already initialized: ${asset.toBase58()}`);
  }

  const mint = Keypair.generate();
  const sig = await program.methods
    .initializeAsset(Array.from(assetId), 0)
    .accountsPartial({
      admin: provider.wallet.publicKey,
      config,
      permanentDelegate: pda(Buffer.from("permanent_delegate"), mint.publicKey.toBuffer()),
      escrowAuthority: pda(Buffer.from("escrow_authority"), mint.publicKey.toBuffer()),
      mint: mint.publicKey,
      asset,
      tokenProgram: TOKEN_2022_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      rent: SYSVAR_RENT_PUBKEY,
    })
    .signers([mint])
    .rpc({ commitment: "confirmed" });

  console.log("initialize_asset signature:", sig);
  console.log("asset PDA:", asset.toBase58());
  console.log("mint:", mint.publicKey.toBase58());
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

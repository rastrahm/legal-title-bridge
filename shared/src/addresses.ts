import { z } from 'zod';
import { NetworkIdSchema } from './network.ts';

const EthereumAddressSchema = z.string().regex(/^0x[a-fA-F0-9]{40}$/);
const SolanaAddressSchema = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);

export const NetworkAddressesSchema = z.object({
  /** Primary Ethereum entry used by older callers (BridgeEndpoint). */
  ethereum: EthereumAddressSchema,
  /** Title-mirror program id on Solana. */
  solana: SolanaAddressSchema,
  titleRegistry: EthereumAddressSchema,
  identityRegistry: EthereumAddressSchema,
  attestationRegistry: EthereumAddressSchema,
  bridgeEndpoint: EthereumAddressSchema,
});

export const AddressesSchema = z.record(NetworkIdSchema, NetworkAddressesSchema);

export type NetworkAddresses = z.infer<typeof NetworkAddressesSchema>;

export const PLACEHOLDER_ETHEREUM_ADDRESS = '0x0000000000000000000000000000000000000000';
export const PLACEHOLDER_SOLANA_ADDRESS = '11111111111111111111111111111111';

const localPlaceholders: NetworkAddresses = {
  ethereum: PLACEHOLDER_ETHEREUM_ADDRESS,
  solana: PLACEHOLDER_SOLANA_ADDRESS,
  titleRegistry: PLACEHOLDER_ETHEREUM_ADDRESS,
  identityRegistry: PLACEHOLDER_ETHEREUM_ADDRESS,
  attestationRegistry: PLACEHOLDER_ETHEREUM_ADDRESS,
  bridgeEndpoint: PLACEHOLDER_ETHEREUM_ADDRESS,
};

/** Sepolia + Solana Devnet — protocol v2 redeploy (2026-12-28). */
const sepoliaDevnet: NetworkAddresses = {
  ethereum: '0x9788b6c1c6A679717E91528b211066485c688201',
  solana: 'CUh3m9nzdH9aEfXg9pJLhtSFZf4yHVsbyHTQNPMHRKS',
  titleRegistry: '0xF3631372e44c95118010635633Da711b0f823cB8',
  identityRegistry: '0xd21d6fee415Cc4BECE233e339B33AFd6B67cF8d5',
  attestationRegistry: '0xc3C7C2D78c02c203AfdBbaA234fa4078a776cDb7',
  bridgeEndpoint: '0x9788b6c1c6A679717E91528b211066485c688201',
};

export const addresses = AddressesSchema.parse({
  local: localPlaceholders,
  'sepolia-devnet': sepoliaDevnet,
});

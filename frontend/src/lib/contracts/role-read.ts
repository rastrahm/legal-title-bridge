/**
 * Read-only AccessControl lookups for the verifier screen.
 */

import { Contract, id } from "ethers";

import { getReadOnlyEthProvider } from "@/lib/eth-rpc";
import type { Dictionary } from "@/lib/i18n";

const ACCESS_ABI = [
  "function hasRole(bytes32 role, address account) view returns (bool)",
] as const;

export interface VerifierRoles {
  verifier: boolean;
  certifier: boolean;
}

/**
 * Read VERIFIER_ROLE and CERTIFIER_ROLE for an account.
 * Returns null when the chain cannot be read.
 */
export async function readVerifierRoles(
  identityAddress: string,
  attestationAddress: string,
  account: string,
): Promise<VerifierRoles | null> {
  try {
    const provider = getReadOnlyEthProvider();
    const identity = new Contract(identityAddress, ACCESS_ABI, provider);
    const attestation = new Contract(attestationAddress, ACCESS_ABI, provider);
    const [verifier, certifier] = await Promise.all([
      identity.hasRole(id("VERIFIER_ROLE"), account) as Promise<boolean>,
      attestation.hasRole(id("CERTIFIER_ROLE"), account) as Promise<boolean>,
    ]);
    return { verifier, certifier };
  } catch {
    return null;
  }
}

/** Warning shown before signing when the connected account lacks a role. */
export function verifierRoleWarning(
  roles: VerifierRoles | null,
  dict: Dictionary,
): string | null {
  if (!roles) return dict.verifierRoleUnknown;
  if (!roles.verifier && !roles.certifier) return dict.verifierNoRole;
  if (!roles.verifier) return dict.verifierNoVerifierRole;
  if (!roles.certifier) return dict.verifierNoCertifierRole;
  return null;
}

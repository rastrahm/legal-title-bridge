/**
 * Historical testnet evidence for the visitor tour and Network panel.
 * Live chain reads stay authoritative; these hashes document the v1 lab cycle.
 */

export type EvidenceChain = "sepolia" | "devnet";

export interface TourEvidenceLink {
  chain: EvidenceChain;
  hash: string;
  /** Short label shown next to the explorer link */
  label: string;
  /** none = display only (messageId / truncated hash); address = Solana account. */
  hrefKind: "tx" | "address" | "none";
}

export interface NetworkEvidenceRow {
  messageId: string;
  msgType: "ISSUE" | "TRANSFER_REQUEST" | "TRANSFER_DECISION" | "FORCED_TRANSFER" | "REPLAY";
  direction: "eth_to_sol" | "sol_to_eth";
  status: "seen" | "signed" | "delivered" | "failed";
  quorum: string;
  hash: string;
  chain: EvidenceChain;
  timeLabel: string;
  rejected: boolean;
  detail: string;
}

const SEPOLIA_TX = "https://sepolia.etherscan.io/tx/";
const DEVNET_TX = "https://explorer.solana.com/tx/";
const DEVNET_ADDRESS = "https://explorer.solana.com/address/";

/** Lab asset used on Sepolia + Devnet (D14: not from the URL). */
export const TOUR_ASSET_ID =
  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

export const TOUR_EVIDENCE = {
  registerAssertion:
    "0x146532b349a8cdd39c59d372e0a08aa870d3e8e90701d065cfff3f212a672221",
  issueUi: "0xa1b9b4b2ad7daa8528b90cc4756c0c7b892e17c181c27c2c1544480cb329b41b",
  issueScript:
    "0x8c8a9eafe8ac22e70f4480c0aa5e3350446e6045cdfece689b21429f8518a29c",
  issueMessageId:
    "0xad678faa8fec83d76039c4c6a7eae7b18f546fe5c61c361a28fbc19389766cf0",
  applyIssue:
    "4LJ1jKZJWcSNzQeiKa2KNweMPxsGuNFqDLoXdFzZdQexJ3b1f1QtjByi8n6MNUQES1WkF1BFx6i3TrTYgwY1tN8c",
  p1First:
    "0x507565a45312f3cf63cc4fa537948ead80328dbbc0640391cdc2c99725d78736",
  /** Second submit of the same messageId; receipt status 0x0 on Sepolia. */
  p1Replay:
    "0x2a54e6bf26403d247f47c1ae5682a8402fd47e2f47d6aaab10a1650388943a52",
  mint: "6HDbgKmdmoBhLjfVNciZiV4tVYDqyTL3LK9Ei6qtQZMU",
  /** Full Devnet DvP escrow signature recovered from the cluster. */
  dvpEscrow:
    "RXJ3ak1YBPcJGGowLPTr9pXuyfcEUEGKXnktn29fdmY8jHoX2Nnt9N38yHdQGVoeWiZgnhVfbAbHdNr72be5d3K",
} as const;

/**
 * Explorer URL for a historical hash. Returns null when the hash is incomplete.
 */
export function evidenceExplorerUrl(
  chain: EvidenceChain,
  hash: string,
): string | null {
  const trimmed = hash.trim();
  if (chain === "sepolia") {
    if (!/^0x[0-9a-fA-F]{64}$/.test(trimmed)) return null;
    return `${SEPOLIA_TX}${trimmed}`;
  }
  if (trimmed.length < 32 || trimmed.includes("…")) return null;
  return `${DEVNET_TX}${trimmed}?cluster=devnet`;
}

/**
 * Explorer URL for a Solana account (mint). Returns null for incomplete ids.
 */
export function evidenceAddressUrl(
  chain: EvidenceChain,
  address: string,
): string | null {
  if (chain !== "devnet") return null;
  const trimmed = address.trim();
  if (trimmed.length < 32 || trimmed.includes("…")) return null;
  return `${DEVNET_ADDRESS}${trimmed}?cluster=devnet`;
}

/** Resolve the explorer href for a pinned tour evidence link. */
export function evidenceLinkHref(link: TourEvidenceLink): string | null {
  if (link.hrefKind === "none") return null;
  if (link.hrefKind === "address") {
    return evidenceAddressUrl(link.chain, link.hash);
  }
  return evidenceExplorerUrl(link.chain, link.hash);
}

/** Per-step hashes shown under the pinned explanation. */
export function evidenceForStep(step: number): TourEvidenceLink[] {
  switch (step) {
    case 2:
      return [
        {
          chain: "sepolia",
          hash: TOUR_EVIDENCE.registerAssertion,
          label: "registerAssertion",
          hrefKind: "tx",
        },
      ];
    case 3:
      return [
        {
          chain: "sepolia",
          hash: TOUR_EVIDENCE.issueUi,
          label: "issue",
          hrefKind: "tx",
        },
      ];
    case 4:
      return [
        {
          chain: "sepolia",
          hash: TOUR_EVIDENCE.issueMessageId,
          label: "messageId ISSUE",
          hrefKind: "none",
        },
        {
          chain: "devnet",
          hash: TOUR_EVIDENCE.applyIssue,
          label: "apply_issue",
          hrefKind: "tx",
        },
      ];
    case 6:
      return [
        {
          chain: "devnet",
          hash: TOUR_EVIDENCE.dvpEscrow,
          label: "DvP escrow",
          hrefKind: "tx",
        },
        {
          chain: "devnet",
          hash: TOUR_EVIDENCE.mint,
          label: "title mint",
          hrefKind: "address",
        },
      ];
    case 7:
      return [
        {
          chain: "sepolia",
          hash: TOUR_EVIDENCE.p1First,
          label: "P1 first submit",
          hrefKind: "tx",
        },
      ];
    default:
      return [];
  }
}

/**
 * Visitor Network catalog from DEPLOY-TESTNET evidence (not live relayer truth).
 */
export function historicalNetworkRows(): NetworkEvidenceRow[] {
  return [
    {
      messageId: TOUR_EVIDENCE.issueMessageId,
      msgType: "ISSUE",
      direction: "eth_to_sol",
      status: "delivered",
      quorum: "2/3",
      hash: TOUR_EVIDENCE.issueUi,
      chain: "sepolia",
      timeLabel: "2026-11-22",
      rejected: false,
      detail: "UI issue → OutboundEmitted ISSUE, then apply_issue on Devnet.",
    },
    {
      messageId: TOUR_EVIDENCE.applyIssue,
      msgType: "ISSUE",
      direction: "eth_to_sol",
      status: "delivered",
      quorum: "2/3",
      hash: TOUR_EVIDENCE.applyIssue,
      chain: "devnet",
      timeLabel: "2026-11-22",
      rejected: false,
      detail: "Solana apply_issue minted 1000 Token-2022 units.",
    },
    {
      messageId: "dvp:devnet:2026-11-23",
      msgType: "TRANSFER_REQUEST",
      direction: "sol_to_eth",
      status: "delivered",
      quorum: "2/3",
      hash: TOUR_EVIDENCE.dvpEscrow,
      chain: "devnet",
      timeLabel: "2026-11-23",
      rejected: false,
      detail: "DvP escrow handoff on Devnet (title + Lab USD).",
    },
    {
      messageId: "p1:replay",
      msgType: "REPLAY",
      direction: "eth_to_sol",
      status: "failed",
      quorum: "2/3",
      hash: TOUR_EVIDENCE.p1Replay,
      chain: "sepolia",
      timeLabel: "2026-11-22",
      rejected: true,
      detail: "P1 replay of a processed messageId reverted (already processed).",
    },
  ];
}

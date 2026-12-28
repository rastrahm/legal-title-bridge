/**
 * Documented Sepolia / Devnet transactions used by the visitor tour.
 * Every hash and timestamp below was checked against the chain (UTC).
 */

import type { Locale } from "@/lib/i18n";
import { sanitizeHttpsUrl } from "@/lib/links";
import { EVIDENCE_COPY, type EvidenceKey } from "@/lib/tour/evidence-copy";

export type EvidenceChain = "sepolia" | "devnet";
export type EvidenceHrefKind = "tx" | "address" | "none";
export type EvidenceIdKind = "messageId" | "transferId";

export interface TourEvidenceLink {
  key: EvidenceKey;
  chain: EvidenceChain;
  hash: string;
  label: string;
  /** ISO-8601 UTC block time, when the entry is a transaction. */
  time: string | null;
  /** Explorer target. messageId is not a transaction. */
  hrefKind: EvidenceHrefKind;
}

export interface NetworkEvidenceRow {
  key: EvidenceKey;
  messageId: string | null;
  idKind: EvidenceIdKind;
  msgType: "ISSUE" | "TRANSFER_REQUEST" | "ADJUSTMENT" | "CREATE" | "CERTIFY";
  direction: "eth_to_sol" | "sol_to_eth" | null;
  status: "delivered" | "rejected" | "emitted" | "escrowed" | "adjusted" | "recorded";
  quorum: string | null;
  hash: string;
  chain: EvidenceChain;
  timeLabel: string;
  rejected: boolean;
  detail: string;
}

/** Lab asset used on Sepolia + Devnet (D14: not from the URL). */
export const TOUR_ASSET_ID =
  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

/** Explorer URL for a historical hash. Returns null when the hash is incomplete. */
export function evidenceExplorerUrl(
  chain: EvidenceChain,
  hash: string,
): string | null {
  const trimmed = hash.trim();
  if (chain === "sepolia") {
    if (!/^0x[0-9a-fA-F]{64}$/.test(trimmed)) return null;
    return sanitizeHttpsUrl(`https://sepolia.etherscan.io/tx/${trimmed}`);
  }
  if (trimmed.length < 32 || trimmed.includes("…")) return null;
  return sanitizeHttpsUrl(
    `https://explorer.solana.com/tx/${trimmed}?cluster=devnet`,
  );
}

/** Explorer URL for an account (Sepolia address or Devnet account). */
export function evidenceAddressUrl(
  chain: EvidenceChain,
  address: string,
): string | null {
  const trimmed = address.trim();
  if (chain === "sepolia") {
    if (!/^0x[0-9a-fA-F]{40}$/.test(trimmed)) return null;
    return sanitizeHttpsUrl(`https://sepolia.etherscan.io/address/${trimmed}`);
  }
  if (trimmed.length < 32 || trimmed.includes("…")) return null;
  return sanitizeHttpsUrl(
    `https://explorer.solana.com/address/${trimmed}?cluster=devnet`,
  );
}

/** Href for a tour evidence row, or null when the value is not a tx/account. */
export function evidenceLinkHref(item: TourEvidenceLink): string | null {
  if (item.hrefKind === "none") return null;
  if (item.hrefKind === "address") {
    return evidenceAddressUrl(item.chain, item.hash);
  }
  return evidenceExplorerUrl(item.chain, item.hash);
}

/** Format an ISO timestamp as "YYYY-MM-DD HH:MM:SS UTC". */
export function formatEvidenceTime(iso: string): string {
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`;
}

interface EvidenceEntry {
  chain: EvidenceChain;
  hash: string;
  time: string | null;
  hrefKind?: EvidenceHrefKind;
}

export const TOUR_EVIDENCE: Record<EvidenceKey, EvidenceEntry> = {
  certifyExistence: {
    chain: "sepolia",
    hash: "0x11b8cb462b8d65c20a17b621578e2890806d462234653e0b5d5128a3bc7e79b2",
    time: "2026-12-28T16:03:24Z",
  },
  certifyRegistry: {
    chain: "sepolia",
    hash: "0x487ab0b3bbbaaff8758b1e9d5b0357b2a9dd8f854c22a38a5fb5b32dd82105b8",
    time: "2026-12-28T16:03:48Z",
  },
  createAsset: {
    chain: "sepolia",
    hash: "0xda1ed923fe23d3afc78754cbb849d214c436eae8aca4b458cd41c3dae392b953",
    time: "2026-12-28T16:04:00Z",
  },
  issueScript: {
    chain: "sepolia",
    hash: "0xde92cc73a192b19f8f170efe25207c73ab644f7938509f3fed98fb46b80ce708",
    time: "2026-12-28T16:04:12Z",
  },
  issueMessageId: {
    chain: "sepolia",
    hash: "0x9944f502ea148a474bfbf32126e4418af8b51d952fd9c307f61c5f60dcf3af76",
    time: null,
    hrefKind: "none",
  },
  issueSecond: {
    chain: "sepolia",
    hash: "0x8b763338480cc187f101a04cd0a9fc591b92a27f16e6317eaa134a61ee1c2571",
    time: "2026-12-28T16:04:24Z",
  },
  issueSecondMessageId: {
    chain: "sepolia",
    hash: "0xb3d465a67c84e8ca4be9413c169186c92d4f4bb96b057845b330a5652062379c",
    time: null,
    hrefKind: "none",
  },
  inboundAccepted: {
    chain: "sepolia",
    hash: "0x6cc8de7fe2a1389ac57b6de32fd0c0bf205890650f406af6b7c29a634bdf1cac",
    time: "2026-12-28T16:05:00Z",
  },
  inboundReplay: {
    chain: "sepolia",
    hash: "0x7cf6e22810ed81dbebff7748654fe98f8851e1455c5861efefb6afbc3f5a38a6",
    time: "2026-12-28T16:05:12Z",
  },
  inboundMessageId: {
    chain: "sepolia",
    hash: "0x665e1ceddc3e97f295c4626c71a22d9e3dbc8b7441bb066260d3fb2e34db79c8",
    time: null,
    hrefKind: "none",
  },
  applyIssue: {
    chain: "devnet",
    hash: "2xXAxhjCkLcd91w5V3BJXpKfWaJxv1zR2HALzqvVxBeUZnUpE8DARKZzz5pAgpeuY13hnpG2AuKcR5BiYoHjnU7u",
    time: "2026-12-28T16:04:37Z",
  },
  applyIssueSecond: {
    chain: "devnet",
    hash: "HAd37LcxxXCjynuVjh1J15ruB8PaocpqLTmsbxtRfTJ6CrismwwsJ38MecBDLm2tkgqQhEex2qszX2JGMuASqDT",
    time: "2026-12-28T16:04:38Z",
  },
  registerIdentity: {
    chain: "sepolia",
    hash: "0x9bb14cf358a7eb618597346deb9d7eaecded42bb0aa53bc5c43943cda0ffb5f1",
    time: "2026-12-28T16:02:48Z",
  },
  dvpEscrow: {
    chain: "devnet",
    hash: "KzqMtjHmZ9ZeESEvinNyyvHKLXh8QshWaCKzE7egYTQ49u4PoRSko8THQisAGUkVYNFAzadT2FV4piGbGD1xcKk",
    time: "2026-12-28T16:04:43Z",
  },
  dvpTransferId: {
    chain: "devnet",
    hash: "0x595dd35cfc5fb0111ef98bc8759e439ba2d04a7f91ba20ce556d5fb67b62c6b1",
    time: null,
    hrefKind: "none",
  },
  dvpInbound: {
    chain: "sepolia",
    hash: "0x6cc8de7fe2a1389ac57b6de32fd0c0bf205890650f406af6b7c29a634bdf1cac",
    time: "2026-12-28T16:05:00Z",
  },
  dvpDecide: {
    chain: "sepolia",
    hash: "0xbf6f4a89b8e0729c5ad8ac20c8608b55f570a571b6f683de928eee4eb93c826f",
    time: "2026-12-28T16:05:24Z",
  },
  dvpApply: {
    chain: "devnet",
    hash: "5oSZsDJ5b3FTpJDh4fqn3B7S49d8LnpYEw4Ti9Zcen1cniNL5obxnnjgxp4oHGTST8CkZkeE5ZofJktG2BoWRctx",
    time: "2026-12-28T16:05:28Z",
  },
  mint: {
    chain: "devnet",
    hash: "J3xdv4fhUvfXasBdnWHTZCGLTgk3RBKNPMQxYkktruFz",
    time: null,
    hrefKind: "address",
  },
};

const STEP_EVIDENCE: Record<number, EvidenceKey[]> = {
  1: ["createAsset"],
  2: ["registerIdentity", "certifyExistence", "certifyRegistry"],
  3: ["issueScript", "issueSecond"],
  4: ["issueMessageId", "applyIssue"],
  5: ["issueScript", "issueMessageId", "issueSecond", "issueSecondMessageId", "applyIssue", "applyIssueSecond", "mint"],
  6: ["dvpEscrow", "dvpInbound", "dvpDecide", "dvpApply"],
  7: ["inboundAccepted", "inboundReplay", "inboundMessageId"],
};

/** Evidence links shown on each tour step (1–8). */
export function evidenceForStep(
  step: number,
  locale: Locale = "es",
): TourEvidenceLink[] {
  const copy = EVIDENCE_COPY[locale];
  return (STEP_EVIDENCE[step] ?? []).map((key) => {
    const entry = TOUR_EVIDENCE[key];
    return {
      key,
      chain: entry.chain,
      hash: entry.hash,
      label: copy[key].label,
      time: entry.time,
      hrefKind: entry.hrefKind ?? "tx",
    };
  });
}

type RowSpec = Omit<NetworkEvidenceRow, "hash" | "chain" | "timeLabel" | "detail">;

const ROWS: RowSpec[] = [
  {
    key: "certifyRegistry",
    messageId: null,
    idKind: "messageId",
    msgType: "CERTIFY",
    direction: null,
    status: "recorded",
    quorum: null,
    rejected: false,
  },
  {
    key: "createAsset",
    messageId: null,
    idKind: "messageId",
    msgType: "CREATE",
    direction: null,
    status: "recorded",
    quorum: null,
    rejected: false,
  },
  {
    key: "issueScript",
    messageId: TOUR_EVIDENCE.issueMessageId.hash,
    idKind: "messageId",
    msgType: "ISSUE",
    direction: "eth_to_sol",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
  {
    key: "issueSecond",
    messageId: TOUR_EVIDENCE.issueSecondMessageId.hash,
    idKind: "messageId",
    msgType: "ISSUE",
    direction: "eth_to_sol",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
  {
    key: "inboundAccepted",
    messageId: TOUR_EVIDENCE.inboundMessageId.hash,
    idKind: "messageId",
    msgType: "TRANSFER_REQUEST",
    direction: "sol_to_eth",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
  {
    key: "inboundReplay",
    messageId: TOUR_EVIDENCE.inboundMessageId.hash,
    idKind: "messageId",
    msgType: "TRANSFER_REQUEST",
    direction: "sol_to_eth",
    status: "rejected",
    quorum: null,
    rejected: true,
  },
  {
    key: "applyIssue",
    messageId: TOUR_EVIDENCE.issueMessageId.hash,
    idKind: "messageId",
    msgType: "ISSUE",
    direction: "eth_to_sol",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
  {
    key: "applyIssueSecond",
    messageId: TOUR_EVIDENCE.issueSecondMessageId.hash,
    idKind: "messageId",
    msgType: "ISSUE",
    direction: "eth_to_sol",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
  {
    key: "dvpEscrow",
    messageId: TOUR_EVIDENCE.dvpTransferId.hash,
    idKind: "transferId",
    msgType: "TRANSFER_REQUEST",
    direction: "sol_to_eth",
    status: "escrowed",
    quorum: null,
    rejected: false,
  },
  {
    key: "dvpDecide",
    messageId: TOUR_EVIDENCE.dvpTransferId.hash,
    idKind: "transferId",
    msgType: "TRANSFER_REQUEST",
    direction: "eth_to_sol",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
  {
    key: "dvpApply",
    messageId: TOUR_EVIDENCE.dvpTransferId.hash,
    idKind: "transferId",
    msgType: "TRANSFER_REQUEST",
    direction: "eth_to_sol",
    status: "delivered",
    quorum: "2/3",
    rejected: false,
  },
];

/** Historical bridge rows for the Network table, in chronological order. */
export function historicalNetworkRows(
  locale: Locale = "es",
): NetworkEvidenceRow[] {
  const copy = EVIDENCE_COPY[locale];
  return ROWS.map((row) => {
    const entry = TOUR_EVIDENCE[row.key];
    return {
      ...row,
      hash: entry.hash,
      chain: entry.chain,
      timeLabel: entry.time ? formatEvidenceTime(entry.time) : "—",
      detail: copy[row.key].detail ?? copy[row.key].label,
    };
  }).sort((a, b) => a.timeLabel.localeCompare(b.timeLabel));
}

const STEP_ROW: Record<number, EvidenceKey> = {
  1: "createAsset",
  2: "certifyRegistry",
  3: "issueScript",
  4: "applyIssue",
  5: "issueSecond",
  6: "dvpEscrow",
  7: "inboundReplay",
  8: "issueScript",
};

/** Evidence row preselected in the Network table for a tour step. */
export function evidenceRowForStep(step: number): EvidenceKey {
  return STEP_ROW[step] ?? "issueScript";
}

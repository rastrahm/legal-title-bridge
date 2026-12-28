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
    hash: "0xd59ed98556ad14e8ccf2a9e155c6d5d1396d38c02969448dd9ef8ff798cbd1db",
    time: "2026-11-21T16:06:48Z",
  },
  certifyRegistry: {
    chain: "sepolia",
    hash: "0xb98aef1f92f6bbde79575ddd9bb2046c173828b3da7c6e4cfa2dc55cdcf6ae05",
    time: "2026-11-21T16:07:12Z",
  },
  createAsset: {
    chain: "sepolia",
    hash: "0x085c99389ae0b03462d4987b89a80c22723126b38cd830636091b0659cf74f27",
    time: "2026-11-21T16:07:24Z",
  },
  issueScript: {
    chain: "sepolia",
    hash: "0x8c8a9eafe8ac22e70f4480c0aa5e3350446e6045cdfece689b21429f8518a29c",
    time: "2026-11-21T16:08:00Z",
  },
  issueMessageId: {
    chain: "sepolia",
    hash: "0xad678faa8fec83d76039c4c6a7eae7b18f546fe5c61c361a28fbc19389766cf0",
    time: null,
    hrefKind: "none",
  },
  inboundAccepted: {
    chain: "sepolia",
    hash: "0x507565a45312f3cf63cc4fa537948ead80328dbbc0640391cdc2c99725d78736",
    time: "2026-11-21T16:09:36Z",
  },
  inboundReplay: {
    chain: "sepolia",
    hash: "0x2a54e6bf26403d247f47c1ae5682a8402fd47e2f47d6aaab10a1650388943a52",
    time: "2026-11-21T16:09:48Z",
  },
  inboundMessageId: {
    chain: "sepolia",
    hash: "0xb95123f4676dad57a84214edaece734cbbf1fe907c5adb85070f77a00325b0c3",
    time: null,
    hrefKind: "none",
  },
  applyIssue: {
    chain: "devnet",
    hash: "4LJ1jKZJWcSNzQeiKa2KNweMPxsGuNFqDLoXdFzZdQexJ3b1f1QtjByi8n6MNUQES1WkF1BFx6i3TrTYgwY1tN8c",
    time: "2026-11-21T17:11:45Z",
  },
  registerIdentity: {
    chain: "sepolia",
    hash: "0x146532b349a8cdd39c59d372e0a08aa870d3e8e90701d065cfff3f212a672221",
    time: "2026-11-21T21:10:12Z",
  },
  issueUi: {
    chain: "sepolia",
    hash: "0xa1b9b4b2ad7daa8528b90cc4756c0c7b892e17c181c27c2c1544480cb329b41b",
    time: "2026-11-21T21:47:36Z",
  },
  dvpEscrow: {
    chain: "devnet",
    hash: "RXJ3ak1YBPcJGGowLPTr9pXuyfcEUEGKXnktn29fdmY8jHoX2Nnt9N38yHdQGVoeWiZgnhVfbAbHdNr72be5d3K",
    time: "2026-11-23T12:48:52Z",
  },
  dvpTransferId: {
    chain: "devnet",
    hash: "0x1bfebdbac83f1fe6b915d524e800f8d51e66966ed9d3eee3b9aa46fddb81953b",
    time: null,
    hrefKind: "none",
  },
  supplyAdjustment: {
    chain: "devnet",
    hash: "dNPsfrEr8f4JBMxfBxz7unMXrJpBs4zs78NGjZogq6SzYwv4whh7YXUTYSJH1cUGY3j8CJm7AdqhU2Qo8HmP1hE",
    time: "2026-12-24T13:22:38Z",
  },
  mint: {
    chain: "devnet",
    hash: "6HDbgKmdmoBhLjfVNciZiV4tVYDqyTL3LK9Ei6qtQZMU",
    time: null,
    hrefKind: "address",
  },
};

const STEP_EVIDENCE: Record<number, EvidenceKey[]> = {
  1: ["createAsset"],
  2: ["certifyExistence", "certifyRegistry", "registerIdentity"],
  3: ["issueScript", "issueUi"],
  4: ["issueMessageId", "applyIssue"],
  5: ["supplyAdjustment", "mint"],
  6: ["dvpEscrow", "mint"],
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
    key: "issueUi",
    messageId: TOUR_EVIDENCE.issueMessageId.hash,
    idKind: "messageId",
    msgType: "ISSUE",
    direction: "eth_to_sol",
    status: "emitted",
    quorum: null,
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
    key: "supplyAdjustment",
    messageId: null,
    idKind: "messageId",
    msgType: "ADJUSTMENT",
    direction: null,
    status: "adjusted",
    quorum: null,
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
  5: "supplyAdjustment",
  6: "dvpEscrow",
  7: "inboundReplay",
  8: "issueUi",
};

/** Evidence row preselected in the Network table for a tour step. */
export function evidenceRowForStep(step: number): EvidenceKey {
  return STEP_ROW[step] ?? "issueScript";
}

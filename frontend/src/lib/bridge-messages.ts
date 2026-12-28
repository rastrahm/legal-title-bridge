/**
 * Normalize demo / relayer / evidence rows for the Network-style message panel.
 */

import type { DemoState } from "@/lib/demo/store";
import { t, type Dictionary, type Locale } from "@/lib/i18n";
import type { RelayerMessage } from "@/lib/relayer-client";
import {
  evidenceExplorerUrl,
  evidenceRowForStep,
  historicalNetworkRows,
  type EvidenceIdKind,
  type NetworkEvidenceRow,
} from "@/lib/tour/evidence";

export interface NetworkPanelRow {
  key: string;
  messageId: string | null;
  idKind: EvidenceIdKind;
  msgType: string;
  direction: "eth_to_sol" | "sol_to_eth" | null;
  status: string;
  quorum: string | null;
  hash: string | null;
  href: string | null;
  timeLabel: string;
  rejected: boolean;
  detail: string;
  source: "demo" | "relayer" | "evidence";
}

function shortHash(value: string): string {
  if (value.length <= 18) return value;
  return `${value.slice(0, 10)}…${value.slice(-6)}`;
}

export function shortenMessageId(value: string): string {
  return shortHash(value);
}

/** Localized label for a bridge message status; unknown values pass through. */
export function messageStatusLabel(dict: Dictionary, status: string): string {
  switch (status) {
    case "seen":
      return dict.statusSeen;
    case "finalized":
      return dict.statusFinalized;
    case "signed":
      return dict.statusSigned;
    case "delivered":
      return dict.statusDelivered;
    case "failed":
      return dict.statusFailed;
    case "rejected":
      return dict.statusRejected;
    case "emitted":
      return dict.statusEmitted;
    case "escrowed":
      return dict.statusEscrowed;
    case "adjusted":
      return dict.statusAdjusted;
    case "recorded":
      return dict.statusRecorded;
    default:
      return status;
  }
}

/** Localized message type for non-protocol rows. */
export function messageTypeLabel(dict: Dictionary, msgType: string): string {
  switch (msgType) {
    case "ADJUSTMENT":
      return dict.msgTypeAdjustment;
    case "CREATE":
      return dict.msgTypeCreate;
    case "CERTIFY":
      return dict.msgTypeCertify;
    default:
      return msgType;
  }
}

function fromEvidence(row: NetworkEvidenceRow): NetworkPanelRow {
  return {
    key: `evidence:${row.key}`,
    messageId: row.messageId,
    idKind: row.idKind,
    msgType: row.msgType,
    direction: row.direction,
    status: row.status,
    quorum: row.quorum,
    hash: row.hash,
    href: evidenceExplorerUrl(row.chain, row.hash),
    timeLabel: row.timeLabel,
    rejected: row.rejected,
    detail: row.detail,
    source: "evidence",
  };
}

function fromDemo(
  message: DemoState["messages"][number],
  dict: Dictionary,
): NetworkPanelRow {
  return {
    key: `demo:${message.messageId}`,
    messageId: message.messageId,
    idKind: "messageId",
    msgType: message.messageId.split(":")[0]?.toUpperCase() ?? "MSG",
    direction: message.direction,
    status: message.status,
    quorum: null,
    hash: null,
    href: null,
    timeLabel: "demo",
    rejected: false,
    detail: dict.networkDetailDemo,
    source: "demo",
  };
}

function fromRelayer(
  message: RelayerMessage,
  index: number,
  dict: Dictionary,
): NetworkPanelRow {
  const status = message.status ?? "seen";
  const direction =
    message.direction === "sol_to_eth"
      ? "sol_to_eth"
      : message.direction === "eth_to_sol"
        ? "eth_to_sol"
        : null;
  return {
    key: `relayer:${message.messageId ?? index}:${index}`,
    messageId: message.messageId ?? null,
    idKind: "messageId",
    msgType: message.msgType ?? "MSG",
    direction,
    status,
    quorum: message.quorum ?? null,
    hash: message.txHash ?? null,
    href: null,
    timeLabel: message.timeLabel ?? "relayer",
    rejected: status === "failed",
    detail: dict.networkDetailRelayer,
    source: "relayer",
  };
}

export interface BuildNetworkRowsInput {
  e2eLab: boolean;
  demoMessages: DemoState["messages"];
  relayerMessages: RelayerMessage[] | null;
  locale?: Locale;
}

/**
 * E2E keeps the demo store. Visitor/lab prefers relayer rows when present,
 * otherwise historical evidence so the panel is never empty on testnet.
 */
export function buildNetworkRows(
  input: BuildNetworkRowsInput,
): NetworkPanelRow[] {
  const locale = input.locale ?? "es";
  const dict = t(locale);
  if (input.e2eLab) {
    return input.demoMessages.map((m) => fromDemo(m, dict));
  }
  if (input.relayerMessages && input.relayerMessages.length > 0) {
    return input.relayerMessages.map((m, i) => fromRelayer(m, i, dict));
  }
  return historicalNetworkRows(locale).map(fromEvidence);
}

/** Key of the row to preselect on a tour step, when that row is present. */
export function selectedRowForStep(
  rows: NetworkPanelRow[],
  step: number,
): string | null {
  const key = `evidence:${evidenceRowForStep(step)}`;
  if (rows.some((r) => r.key === key)) return key;
  // Step 8 highlights the first issuance even when rows come from the relayer.
  if (step === 8) return rows.find((r) => r.msgType === "ISSUE")?.key ?? null;
  return null;
}

/**
 * Normalize demo / relayer / evidence rows for the Network-style message panel.
 */

import type { DemoState } from "@/lib/demo/store";
import type { RelayerMessage } from "@/lib/relayer-client";
import {
  evidenceExplorerUrl,
  historicalNetworkRows,
  type NetworkEvidenceRow,
} from "@/lib/tour/evidence";

export interface NetworkPanelRow {
  key: string;
  messageId: string;
  msgType: string;
  direction: "eth_to_sol" | "sol_to_eth";
  status: string;
  quorum: string;
  hash: string;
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

function fromEvidence(row: NetworkEvidenceRow): NetworkPanelRow {
  return {
    key: `evidence:${row.messageId}`,
    messageId: row.messageId,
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
): NetworkPanelRow {
  return {
    key: `demo:${message.messageId}`,
    messageId: message.messageId,
    msgType: message.messageId.split(":")[0]?.toUpperCase() ?? "MSG",
    direction: message.direction,
    status: message.status,
    quorum: "lab",
    hash: message.messageId,
    href: null,
    timeLabel: "demo",
    rejected: false,
    detail: "Playwright / local demo store — not testnet truth.",
    source: "demo",
  };
}

function fromRelayer(message: RelayerMessage, index: number): NetworkPanelRow {
  const messageId = message.messageId ?? `relayer:${index}`;
  const status = message.status ?? "seen";
  const direction =
    message.direction === "sol_to_eth" ? "sol_to_eth" : "eth_to_sol";
  return {
    key: `relayer:${messageId}`,
    messageId,
    msgType: message.msgType ?? "MSG",
    direction,
    status,
    quorum: message.quorum ?? "—",
    hash: message.txHash ?? messageId,
    href: null,
    timeLabel: message.timeLabel ?? "relayer",
    rejected: status === "failed",
    detail: "Informed by the relayer (not on-chain truth).",
    source: "relayer",
  };
}

export interface BuildNetworkRowsInput {
  e2eLab: boolean;
  demoMessages: DemoState["messages"];
  relayerMessages: RelayerMessage[] | null;
}

/**
 * E2E keeps the demo store. Visitor/lab prefers relayer rows when present,
 * otherwise historical evidence so the panel is never empty on testnet.
 */
export function buildNetworkRows(
  input: BuildNetworkRowsInput,
): NetworkPanelRow[] {
  if (input.e2eLab) {
    return input.demoMessages.map(fromDemo);
  }
  if (input.relayerMessages && input.relayerMessages.length > 0) {
    return input.relayerMessages.map(fromRelayer);
  }
  return historicalNetworkRows().map(fromEvidence);
}

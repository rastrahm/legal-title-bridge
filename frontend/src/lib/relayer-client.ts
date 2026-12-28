/**
 * Read-only relayer HTTP client. Responses are informational only (W6).
 * Chain truth for balances / ownership must come from chain readers.
 */

import { z } from "zod";

const ReconcileSchema = z
  .object({
    i2Ok: z.boolean().optional(),
    i2Balanced: z.boolean().optional(),
    ethCirculating: z.string().optional(),
    ethIssued: z.string().optional(),
    solIssued: z.string().optional(),
    solSupply: z.string().optional(),
    readAt: z.string().optional(),
  })
  .passthrough();

const StatusSchema = z
  .object({
    i2Ok: z.boolean().optional(),
    ethCirculating: z.string().optional(),
    solIssued: z.string().optional(),
    messageCount: z.number().int().nonnegative().optional(),
    ok: z.boolean().optional(),
    source: z.string().optional(),
    reconcile: ReconcileSchema.nullable().optional(),
  })
  .passthrough();

export interface RelayerStatus {
  /** True only when the relayer published I2, eth, and sol from a snapshot. */
  informedI2: boolean;
  i2Ok: boolean | null;
  ethCirculating: string | null;
  solIssued: string | null;
  messageCount: number;
  /** ISO-8601 time of the relayer snapshot, when published. */
  readAt?: string | null;
}

function informedSupply(value: string | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "—") return null;
  return trimmed;
}

function parseRelayerStatus(raw: z.infer<typeof StatusSchema>): RelayerStatus {
  const reconcile = raw.reconcile ?? null;
  const i2OkRaw = raw.i2Ok ?? reconcile?.i2Ok ?? reconcile?.i2Balanced;
  const ethRaw =
    informedSupply(raw.ethCirculating) ??
    informedSupply(reconcile?.ethCirculating) ??
    informedSupply(reconcile?.ethIssued);
  const solRaw =
    informedSupply(raw.solIssued) ??
    informedSupply(reconcile?.solIssued) ??
    informedSupply(reconcile?.solSupply);
  const informedI2 =
    typeof i2OkRaw === "boolean" && ethRaw != null && solRaw != null;
  return {
    informedI2,
    i2Ok: informedI2 ? Boolean(i2OkRaw) : null,
    ethCirculating: informedI2 ? ethRaw : null,
    solIssued: informedI2 ? solRaw : null,
    messageCount: raw.messageCount ?? 0,
    readAt:
      informedI2 && reconcile?.readAt && !Number.isNaN(Date.parse(reconcile.readAt))
        ? new Date(reconcile.readAt).toISOString()
        : null,
  };
}

const RelayerMessageSchema = z
  .object({
    messageId: z.string().optional(),
    status: z.string().optional(),
    direction: z.string().optional(),
    msgType: z.string().optional(),
    quorum: z.string().optional(),
    txHash: z.string().optional(),
    timeLabel: z.string().optional(),
  })
  .passthrough();

export type RelayerMessage = z.infer<typeof RelayerMessageSchema>;

const MessagesSchema = z
  .object({
    source: z.string().optional(),
    messages: z.array(RelayerMessageSchema).optional(),
  })
  .passthrough();

export interface RelayerClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
}

/**
 * GET /status — never used as sole authority for ownership actions.
 * Accepts both the UI fixture schema and the live testnet runner JSON.
 */
export async function fetchRelayerStatus(
  opts: RelayerClientOptions,
): Promise<RelayerStatus> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(`${opts.baseUrl.replace(/\/$/, "")}/status`, {
    method: "GET",
  });
  if (!res.ok) {
    throw new Error(`relayer status HTTP ${res.status}`);
  }
  const json: unknown = await res.json();
  return parseRelayerStatus(StatusSchema.parse(json));
}

/**
 * GET /messages — informed list only. Empty array is valid while the runner
 * has not wired the watch→sign→deliver loop.
 */
export async function fetchRelayerMessages(
  opts: RelayerClientOptions,
): Promise<RelayerMessage[]> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(`${opts.baseUrl.replace(/\/$/, "")}/messages`, {
    method: "GET",
  });
  if (!res.ok) {
    throw new Error(`relayer messages HTTP ${res.status}`);
  }
  const json: unknown = await res.json();
  const parsed = MessagesSchema.parse(json);
  return parsed.messages ?? [];
}

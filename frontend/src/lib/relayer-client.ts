/**
 * Read-only relayer HTTP client. Responses are informational only (W6).
 * Chain truth for balances / ownership must come from chain readers.
 */

import { z } from "zod";

const StatusSchema = z
  .object({
    i2Ok: z.boolean().optional(),
    ethCirculating: z.string().optional(),
    solIssued: z.string().optional(),
    messageCount: z.number().int().nonnegative().optional(),
    ok: z.boolean().optional(),
    source: z.string().optional(),
  })
  .passthrough()
  .transform((raw) => ({
    i2Ok: raw.i2Ok ?? false,
    ethCirculating: raw.ethCirculating ?? "—",
    solIssued: raw.solIssued ?? "—",
    messageCount: raw.messageCount ?? 0,
  }));

export type RelayerStatus = z.infer<typeof StatusSchema>;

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
  return StatusSchema.parse(json);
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

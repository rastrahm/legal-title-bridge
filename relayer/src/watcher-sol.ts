/**
 * Solana event watcher — only accepts `finalized` commitment (protocol).
 */

import {
  encode,
  messageIdOfWire,
  toHex,
  transferRequestFromEvent,
  type TransferRequestDomain,
  type TransferRequestedEvent,
} from '@legal-title-bridge/shared';

export type SolCommitment = 'processed' | 'confirmed' | 'finalized';

export interface SolBridgeEvent {
  messageId: string;
  msgType: number;
  wire: Uint8Array;
  slot: number;
}

export interface SolEventSource {
  getEvents(commitment: SolCommitment): Promise<SolBridgeEvent[]>;
}

export interface WatcherSolOptions {
  rpc: SolEventSource;
  /** Must be finalized in production; injectable for tests. */
  commitment?: SolCommitment;
  onFinalized: (ev: SolBridgeEvent) => void | Promise<void>;
}

export class WatcherSol {
  private readonly commitment: SolCommitment;
  private readonly seen = new Set<string>();

  constructor(private readonly opts: WatcherSolOptions) {
    this.commitment = opts.commitment ?? 'finalized';
  }

  async poll(): Promise<number> {
    if (this.commitment !== 'finalized') {
      // Defense: refuse to act on unsafe commitments in the default path.
      throw new Error(`WatcherSol refuses commitment=${this.commitment}; use finalized`);
    }
    const events = await this.opts.rpc.getEvents(this.commitment);
    let n = 0;
    for (const ev of events) {
      if (this.seen.has(ev.messageId)) continue;
      this.seen.add(ev.messageId);
      await this.opts.onFinalized(ev);
      n += 1;
    }
    return n;
  }
}

/** Turn a Solana `TransferRequested` event into the TRANSFER_REQUEST bridge event for Ethereum. */
export function transferRequestedToBridgeEvent(
  event: TransferRequestedEvent,
  domain: TransferRequestDomain,
  slot: number,
): SolBridgeEvent {
  const packet = transferRequestFromEvent(event, domain);
  const wire = encode(packet);
  return { messageId: toHex(messageIdOfWire(wire)), msgType: packet.msgType, wire, slot };
}

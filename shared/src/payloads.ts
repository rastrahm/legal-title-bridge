import { z } from 'zod';

import { MsgType, PACKET_VERSION, type Packet } from './codec.ts';

/** Typed payload builders — layouts match doc/PROTOCOLO-EN.md. */

const U64_MAX = (1n << 64n) - 1n;
const U256_MAX = (1n << 256n) - 1n;

const Bytes32 = z.custom<Uint8Array>((b) => b instanceof Uint8Array && b.length === 32, 'expected 32 bytes');
const U64 = z.bigint().min(0n).max(U64_MAX);
const NonZeroU64 = z.bigint().min(1n).max(U64_MAX);
const U256 = z.bigint().min(0n).max(U256_MAX);

function writeUint(buf: Uint8Array, offset: number, size: number, value: bigint): void {
  let v = value;
  for (let i = size - 1; i >= 0; i--) {
    buf[offset + i] = Number(v & 0xffn);
    v >>= 8n;
  }
}

function concat32(words: Array<Uint8Array | bigint>): Uint8Array {
  const out = new Uint8Array(words.length * 32);
  words.forEach((w, i) => {
    if (typeof w === 'bigint') writeUint(out, i * 32, 32, U256.parse(w));
    else out.set(Bytes32.parse(w), i * 32);
  });
  return out;
}

export function encodeIssuePayload(assetId: Uint8Array, amount: bigint, toHolder: Uint8Array): Uint8Array {
  return concat32([assetId, amount, toHolder]);
}

export function encodeDecisionPayload(
  transferId: Uint8Array,
  outcome: number,
  reasonCode: number,
  amount: bigint,
): Uint8Array {
  const out = new Uint8Array(66);
  out.set(Bytes32.parse(transferId), 0);
  out[32] = outcome;
  out[33] = reasonCode;
  writeUint(out, 34, 32, U256.parse(amount));
  return out;
}

export function encodeForcedPayload(
  assetId: Uint8Array,
  from: Uint8Array,
  to: Uint8Array,
  amount: bigint,
  resolutionHash: Uint8Array,
): Uint8Array {
  return concat32([assetId, from, to, amount, resolutionHash]);
}

export const TransferRequestPayloadSchema = z.object({
  transferId: Bytes32,
  seller: Bytes32,
  buyer: Bytes32,
  amount: U256,
  paymentMint: Bytes32,
  paymentAmount: U256,
  deadline: U64,
  travelRuleHash: Bytes32,
});
export type TransferRequestPayload = z.infer<typeof TransferRequestPayloadSchema>;

export function encodeTransferRequestPayload(input: TransferRequestPayload): Uint8Array {
  const p = TransferRequestPayloadSchema.parse(input);
  const out = new Uint8Array(232);
  out.set(concat32([p.transferId, p.seller, p.buyer, p.amount, p.paymentMint, p.paymentAmount]), 0);
  writeUint(out, 192, 8, p.deadline);
  out.set(p.travelRuleHash, 200);
  return out;
}

/** Fields of the Solana `TransferRequested` event, normalized to bytes and bigints. */
export const TransferRequestedEventSchema = TransferRequestPayloadSchema.extend({
  nonce: NonZeroU64,
});
export type TransferRequestedEvent = z.infer<typeof TransferRequestedEventSchema>;

/** Solana → Ethereum domain for a TRANSFER_REQUEST packet. */
export const TransferRequestDomainSchema = z.object({
  srcChain: U64,
  dstChain: U64,
  /** Solana program id bytes (BridgeEndpoint.REMOTE_EMITTER). */
  emitter: Bytes32,
  epoch: U64,
});
export type TransferRequestDomain = z.infer<typeof TransferRequestDomainSchema>;

/** Build the TRANSFER_REQUEST packet for a `TransferRequested` event using its nonce. */
export function transferRequestFromEvent(event: TransferRequestedEvent, domain: TransferRequestDomain): Packet {
  const ev = TransferRequestedEventSchema.parse(event);
  const d = TransferRequestDomainSchema.parse(domain);
  return {
    version: PACKET_VERSION,
    srcChain: d.srcChain,
    dstChain: d.dstChain,
    emitter: d.emitter,
    epoch: d.epoch,
    nonce: ev.nonce,
    msgType: MsgType.TRANSFER_REQUEST,
    payload: encodeTransferRequestPayload(ev),
  };
}

/** Seed prefix of the Solana `UsedNonce` PDA. */
export const USED_NONCE_SEED = 'used_nonce';

/** Big-endian nonce bytes used as the second seed of the `UsedNonce` PDA. */
export function nonceSeed(nonce: bigint): Uint8Array {
  const out = new Uint8Array(8);
  writeUint(out, 0, 8, U64.parse(nonce));
  return out;
}

/**
 * Data for a single Solana secp256k1 instruction carrying several relayer
 * signatures over one shared 32-byte message. Keeps apply_* transactions small.
 * Each signature must be over keccak256(message).
 */
export function secp256k1QuorumData(
  message: Uint8Array,
  signers: Array<{ ethAddress: Uint8Array; r: Uint8Array; s: Uint8Array; yParity: number }>,
  instructionIndex = 0,
): Uint8Array {
  const n = signers.length;
  const header = 1 + 11 * n;
  const perSig = 20 + 65;
  const msgOffset = header + perSig * n;
  const data = new Uint8Array(msgOffset + message.length);
  const view = new DataView(data.buffer);
  data[0] = n;
  signers.forEach((sig, i) => {
    const ethOffset = header + perSig * i;
    const sigOffset = ethOffset + 20;
    const base = 1 + 11 * i;
    view.setUint16(base, sigOffset, true);
    data[base + 2] = instructionIndex;
    view.setUint16(base + 3, ethOffset, true);
    data[base + 5] = instructionIndex;
    view.setUint16(base + 6, msgOffset, true);
    view.setUint16(base + 8, message.length, true);
    data[base + 10] = instructionIndex;
    data.set(sig.ethAddress, ethOffset);
    data.set(sig.r, sigOffset);
    data.set(sig.s, sigOffset + 32);
    data[sigOffset + 64] = sig.yParity;
  });
  data.set(message, msgOffset);
  return data;
}

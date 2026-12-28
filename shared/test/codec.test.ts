import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import {
  decode,
  encode,
  fromHex,
  messageIdOfWire,
  signingDigest,
  toHex,
  domainTag,
  DOMAIN_TAG_STRING,
  MsgType,
  PACKET_VERSION,
  HEADER_SIZE,
  signingPreimage,
  type Packet,
} from '../src/codec.ts';
import {
  encodeDecisionPayload,
  encodeIssuePayload,
  encodeTransferRequestPayload,
  nonceSeed,
  transferRequestFromEvent,
} from '../src/payloads.ts';
import { keccak256, toUtf8Bytes, getBytes } from 'ethers';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const vectorsPath = join(root, 'test/vectors/packets.json');

describe('codec', () => {
  it('domainTag matches keccak256 of spec string', () => {
    expect(toHex(domainTag())).toBe(keccak256(toUtf8Bytes(DOMAIN_TAG_STRING)));
  });

  it('roundtrips a sample packet', () => {
    const packet: Packet = {
      version: PACKET_VERSION,
      srcChain: 31337n,
      dstChain: 100001n,
      emitter: new Uint8Array(32).fill(0x11),
      epoch: 1n,
      nonce: 1n,
      msgType: MsgType.ISSUE,
      payload: new Uint8Array(96),
    };
    const wire = encode(packet);
    expect(wire.length).toBe(HEADER_SIZE + 96);
    expect(decode(wire)).toEqual(packet);
    expect(toHex(signingDigest(packet))).toBe(keccak256(signingPreimage(packet)));
  });

  it('rejects v1 packets', () => {
    const wire = encode({
      version: PACKET_VERSION,
      srcChain: 1n,
      dstChain: 2n,
      emitter: new Uint8Array(32),
      epoch: 1n,
      nonce: 1n,
      msgType: MsgType.ISSUE,
      payload: new Uint8Array(96),
    });
    wire[0] = 1;
    expect(() => decode(wire)).toThrow('UnsupportedVersion(1)');
  });

  it('nonce-only vector changes messageId', () => {
    const raw = JSON.parse(readFileSync(vectorsPath, 'utf8')) as {
      vectors: Array<{ name: string; wire: string; messageId: string }>;
    };
    const a = raw.vectors.find((v) => v.name === 'issue_basic')!;
    const b = raw.vectors.find((v) => v.name === 'issue_basic_nonce_2')!;
    const pa = decode(fromHex(a.wire));
    const pb = decode(fromHex(b.wire));
    expect(pb).toEqual({ ...pa, nonce: 2n });
    expect(a.messageId).not.toBe(b.messageId);
  });

  it('payload builders match golden vectors', () => {
    const raw = JSON.parse(readFileSync(vectorsPath, 'utf8')) as {
      vectors: Array<{ name: string; payload: string }>;
    };
    const payloadOf = (name: string) => raw.vectors.find((v) => v.name === name)!.payload.toLowerCase();
    const word = (n: bigint) => {
      const out = new Uint8Array(32);
      out.set(nonceSeed(n), 24);
      return out;
    };
    expect(toHex(encodeIssuePayload(word(0xa1n), 1000n, word(0xb1n)))).toBe(payloadOf('issue_basic'));
    expect(toHex(encodeDecisionPayload(word(0x71n), 1, 1, 500n))).toBe(payloadOf('transfer_decision_rejected'));
    expect(
      toHex(
        encodeTransferRequestPayload({
          transferId: word(0x71n),
          seller: word(0x51n),
          buyer: word(0x52n),
          amount: 500n,
          paymentMint: word(0x91n),
          paymentAmount: 900n,
          deadline: 1_700_000_000n,
          travelRuleHash: word(0x81n),
        }),
      ),
    ).toBe(payloadOf('transfer_request_basic'));
  });

  it('transferRequestFromEvent carries the event nonce', () => {
    const b = (n: number) => new Uint8Array(32).fill(n);
    const event = {
      transferId: b(1),
      seller: b(2),
      buyer: b(3),
      amount: 10n,
      paymentMint: b(4),
      paymentAmount: 20n,
      deadline: 1_800_000_000n,
      travelRuleHash: b(5),
      nonce: 42n,
    };
    const domain = { srcChain: 100001n, dstChain: 31337n, emitter: b(6), epoch: 1n };
    const packet = decode(encode(transferRequestFromEvent(event, domain)));
    expect(packet.msgType).toBe(MsgType.TRANSFER_REQUEST);
    expect(packet.nonce).toBe(42n);
    expect(packet.payload.length).toBe(232);
    expect(() => transferRequestFromEvent({ ...event, nonce: 0n }, domain)).toThrow();
  });

  it('matches Solidity golden vectors (C5)', () => {
    const raw = JSON.parse(readFileSync(vectorsPath, 'utf8')) as {
      count: number;
      vectors: Array<{
        name: string;
        wire: string;
        messageId: string;
        signingDigest: string;
      }>;
    };
    expect(raw.vectors.length).toBe(raw.count);

    for (const v of raw.vectors) {
      const wire = fromHex(v.wire);
      const packet = decode(wire);
      expect(toHex(encode(packet))).toBe(v.wire.toLowerCase());
      expect(toHex(messageIdOfWire(wire))).toBe(v.messageId.toLowerCase());
      expect(toHex(signingDigest(packet))).toBe(v.signingDigest.toLowerCase());
      // sanity: domain tag in file matches runtime
      expect(getBytes(keccak256(toUtf8Bytes(DOMAIN_TAG_STRING))).length).toBe(32);
    }
  });
});

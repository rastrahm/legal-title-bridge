import { afterEach, describe, expect, it } from 'vitest';
import { decode, encode, messageIdOfWire, toHex } from '@legal-title-bridge/shared';

import { RelayerFleet } from '../src/sim/relayer-fleet.ts';
import { World, type BridgeMessage } from '../src/sim/world.ts';

let fleet: RelayerFleet | undefined;
afterEach(() => {
  fleet?.close();
  fleet = undefined;
});

function rewrap(msg: BridgeMessage, patch: Partial<ReturnType<typeof decode>>): BridgeMessage {
  const wire = encode({ ...decode(msg.wire), ...patch });
  return { ...msg, wire, messageId: toHex(messageIdOfWire(wire)) };
}

describe('protocol v2 nonce (e2e sim)', () => {
  it('identical outbound messages carry distinct nonces and both deliver', async () => {
    const world = new World();
    fleet = new RelayerFleet({ world });
    world.issue('a', 100n);
    const pairs = [
      [world.issueOutbound('a', 10n), world.issueOutbound('a', 10n)],
      [world.forcedTransfer('a', 'b', 5n), world.forcedTransfer('a', 'b', 5n)],
      [world.redeemInKind('a', 1n), world.redeemInKind('a', 1n)],
    ];
    for (const [x, y] of pairs) {
      expect(toHex(decode(x!.wire).payload)).toBe(toHex(decode(y!.wire).payload));
      expect(decode(y!.wire).nonce).toBe(decode(x!.wire).nonce + 1n);
      expect(x!.messageId).not.toBe(y!.messageId);
      fleet.observe(x!, { forceFinal: true });
      fleet.observe(y!, { forceFinal: true });
    }
    await fleet.pump();
    for (const m of pairs.flat()) expect(fleet.store.get(m.messageId)?.status).toBe('delivered');
  });

  it('TRANSFER_REQUEST uses the event nonce and rejects replay and reuse', () => {
    const world = new World();
    world.issue('a', 100n);
    world.registerRequest({ transferId: 't1', seller: 'a', buyer: 'b', amount: 1n, deadline: world.now + 60 });
    const msg = world.transferRequestOutbound('t1');
    expect(decode(msg.wire).nonce).toBe(1n);
    world.consumeInbound(msg);
    expect(() => world.consumeInbound(msg)).toThrow('MessageAlreadyProcessed');
    expect(() => world.consumeInbound(rewrap(msg, { epoch: 2n }))).toThrow('NonceAlreadyUsed');
    expect(() => world.consumeInbound(rewrap(msg, { nonce: 0n }))).toThrow('ZeroNonce');
    const v1 = msg.wire.slice();
    v1[0] = 1;
    expect(() => world.consumeInbound({ ...msg, wire: v1 })).toThrow('UnsupportedVersion(1)');
  });

  it('nonce keeps growing across an epoch change', () => {
    const world = new World();
    world.issue('a', 10n);
    world.issueOutbound('a', 1n);
    world.epoch += 1n;
    expect(decode(world.issueOutbound('a', 1n).wire).nonce).toBe(2n);
  });
});

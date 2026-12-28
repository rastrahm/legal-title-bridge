import { describe, expect, it, vi } from 'vitest';

import { readI2Snapshot, startI2SnapshotPoller, type PublishedI2Snapshot } from '../src/i2-snapshot.ts';

const config = {
  ethRpcUrl: 'https://eth.example',
  solRpcUrl: 'https://sol.example',
  titleRegistry: '0x27fE06348f6937f0f980790EC6963633f2D22F2a',
  assetId: `0x${'aa'.repeat(32)}`,
  mint: '6HDbgKmdmoBhLjfVNciZiV4tVYDqyTL3LK9Ei6qtQZMU',
};

function fakeFetch(eth: unknown, sol: unknown, methods: string[] = []): typeof fetch {
  return (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as { method: string };
    methods.push(body.method);
    const result = body.method === 'eth_call' ? eth : sol;
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result }));
  }) as unknown as typeof fetch;
}

const hex = (n: bigint) => `0x${n.toString(16).padStart(64, '0')}`;

describe('I2 snapshot', () => {
  it('publishes the reconciler result with the read time using read-only calls', async () => {
    const methods: string[] = [];
    const snap = await readI2Snapshot(
      config,
      fakeFetch(hex(5000n), { value: { amount: '5000' } }, methods),
      () => new Date('2026-12-28T12:00:00Z'),
    );
    expect(snap).toEqual({
      i2Ok: true,
      ethCirculating: '5000',
      solIssued: '5000',
      divergences: [],
      assetId: config.assetId,
      readAt: '2026-12-28T12:00:00.000Z',
    });
    expect(methods.sort()).toEqual(['eth_call', 'getTokenSupply']);
  });

  it('reports a divergence', async () => {
    const snap = await readI2Snapshot(config, fakeFetch(hex(5000n), { value: { amount: '1000' } }));
    expect(snap.i2Ok).toBe(false);
  });

  it('rejects malformed responses', async () => {
    await expect(readI2Snapshot(config, fakeFetch('0x', { value: { amount: '1' } }))).rejects.toThrow();
    await expect(readI2Snapshot(config, fakeFetch(hex(1n), { value: {} }))).rejects.toThrow();
    await expect(readI2Snapshot(config, fakeFetch(null, { value: { amount: '1' } }))).rejects.toThrow();
  });

  it('clears the snapshot after a failed refresh', async () => {
    const snap: PublishedI2Snapshot = {
      i2Ok: true,
      ethCirculating: '1',
      solIssued: '1',
      divergences: [],
      assetId: config.assetId,
      readAt: '2026-12-28T12:00:00.000Z',
    };
    const read = vi.fn<() => Promise<PublishedI2Snapshot>>().mockResolvedValueOnce(snap).mockRejectedValueOnce(new Error('down'));
    const onError = vi.fn();
    const poller = startI2SnapshotPoller(read, 60_000, onError);
    await vi.waitFor(() => expect(poller.current()).toBe(snap));
    await poller.refresh();
    expect(poller.current()).toBeNull();
    expect(onError).toHaveBeenCalledOnce();
    poller.stop();
  });
});

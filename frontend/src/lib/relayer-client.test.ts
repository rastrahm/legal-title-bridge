import { describe, expect, it, vi } from "vitest";

import { fetchRelayerMessages, fetchRelayerStatus } from "./relayer-client";

describe("fetchRelayerStatus", () => {
  it("parses GET /status JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        i2Ok: true,
        ethCirculating: "10",
        solIssued: "10",
        messageCount: 2,
      }),
    });
    const status = await fetchRelayerStatus({
      baseUrl: "http://127.0.0.1:8787",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(status.messageCount).toBe(2);
    expect(fetchImpl).toHaveBeenCalledWith(
      "http://127.0.0.1:8787/status",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("accepts the live testnet runner status JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        relayerId: 1,
        address: "0xabc",
        network: "sepolia-devnet",
        messageCount: 0,
        source: "relayer",
      }),
    });
    const status = await fetchRelayerStatus({
      baseUrl: "http://127.0.0.1:3101/",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(status.messageCount).toBe(0);
    expect(status.ethCirculating).toBe("—");
    expect(status.i2Ok).toBe(false);
  });

  it("throws when GET /status is not ok", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(
      fetchRelayerStatus({
        baseUrl: "http://127.0.0.1:3101",
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(/503/);
  });
});

describe("fetchRelayerMessages", () => {
  it("parses GET /messages JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        source: "relayer",
        messages: [{ messageId: "0x1", status: "signed" }],
      }),
    });
    const messages = await fetchRelayerMessages({
      baseUrl: "http://127.0.0.1:3101",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(messages).toHaveLength(1);
    expect(messages[0]?.status).toBe("signed");
    expect(fetchImpl).toHaveBeenCalledWith(
      "http://127.0.0.1:3101/messages",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("treats a missing messages array as empty", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ source: "relayer" }),
    });
    const messages = await fetchRelayerMessages({
      baseUrl: "http://127.0.0.1:3101",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(messages).toEqual([]);
  });

  it("throws when GET /messages is not ok", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 404 });
    await expect(
      fetchRelayerMessages({
        baseUrl: "http://127.0.0.1:3101",
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(/404/);
  });
});

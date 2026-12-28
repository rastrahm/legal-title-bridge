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
    expect(status.informedI2).toBe(false);
    expect(status.i2Ok).toBeNull();
    expect(status.ethCirculating).toBeNull();
    expect(status.solIssued).toBeNull();
  });

  it("reads I2 fields from reconcile when the runner publishes them", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        messageCount: 0,
        source: "relayer",
        reconcile: {
          i2Ok: true,
          ethCirculating: "5000",
          solIssued: "5000",
          readAt: "2026-12-28T12:00:00Z",
        },
      }),
    });
    const status = await fetchRelayerStatus({
      baseUrl: "https://demo.rastrahm.site",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(status.informedI2).toBe(true);
    expect(status.i2Ok).toBe(true);
    expect(status.ethCirculating).toBe("5000");
    expect(status.solIssued).toBe("5000");
    expect(status.readAt).toBe("2026-12-28T12:00:00.000Z");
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

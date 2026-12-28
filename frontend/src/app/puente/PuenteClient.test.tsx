import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wallets/env", () => ({
  isE2eLab: () => false,
}));

vi.mock("@/lib/config/network", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/config/network")>();
  return {
    ...actual,
    getActiveNetwork: () => actual.SEPOLIA_DEVNET_NETWORK,
  };
});

vi.mock("@/lib/tour/live-i2", () => ({
  readLiveBridgeI2: vi.fn(async () => ({
    ethCirculating: "5000",
    solIssued: "1000",
    certified: true,
    ledgerOk: true,
  })),
}));

vi.mock("@/lib/relayer-url", () => ({
  resolveRelayerBaseUrl: () => "https://demo.rastrahm.site",
}));

vi.mock("@/lib/relayer-client", () => ({
  fetchRelayerStatus: vi.fn(async () => {
    throw new Error("down");
  }),
  fetchRelayerMessages: vi.fn(async () => {
    throw new Error("down");
  }),
}));

import { Providers } from "@/components/Providers";

import { PuenteClient } from "./PuenteClient";

describe("PuenteClient", () => {
  it("shows live I2 and hides demo bridge messages when the relayer is down", async () => {
    render(
      <Providers>
        <PuenteClient />
      </Providers>,
    );

    expect(await screen.findByTestId("chain-i2")).toHaveTextContent(
      /Eth 5000 \/ Sol 1000/,
    );
    expect(screen.getByTestId("chain-i2")).toHaveTextContent(/Divergencia|divergence/i);
    expect(screen.queryByText(/decision:demo:Approved/)).not.toBeInTheDocument();
    expect(screen.queryByText(/issue:demo/)).not.toBeInTheDocument();
  });
});

describe("PuenteClient live relayer status", () => {
  it("does not invent I2=false when the relayer has no reconcile snapshot", async () => {
    const { fetchRelayerStatus, fetchRelayerMessages } = await import(
      "@/lib/relayer-client"
    );
    vi.mocked(fetchRelayerStatus).mockResolvedValueOnce({
      i2Ok: null,
      ethCirculating: null,
      solIssued: null,
      messageCount: 0,
      informedI2: false,
    });
    vi.mocked(fetchRelayerMessages).mockResolvedValueOnce([]);

    render(
      <Providers>
        <PuenteClient />
      </Providers>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("relayer-status")).toHaveTextContent(
        /no publica un cuadre|publishes no supply reconciliation/i,
      ),
    );
    expect(screen.getByTestId("relayer-status")).not.toHaveTextContent(
      /I2=false/,
    );
    expect(screen.getByTestId("relayer-status")).not.toHaveTextContent(/eth=—/);
    expect(screen.getByTestId("relayer-status")).not.toHaveTextContent(
      /Relayer no disponible|Relayer unavailable/,
    );
  });

  it("describes a relayer snapshot in readable words", async () => {
    const { fetchRelayerStatus } = await import("@/lib/relayer-client");
    vi.mocked(fetchRelayerStatus).mockResolvedValueOnce({
      i2Ok: true,
      ethCirculating: "5000",
      solIssued: "5000",
      messageCount: 0,
      informedI2: true,
      readAt: "2026-12-28T12:00:00.000Z",
    });
    render(
      <Providers>
        <PuenteClient />
      </Providers>,
    );
    const status = await screen.findByText(/Ethereum: 5000 · Solana: 5000/);
    expect(status).toBeInTheDocument();
    const box = screen.getByTestId("relayer-status");
    expect(box).toHaveTextContent("2026-12-28 12:00:00 UTC");
    expect(box).toHaveTextContent(/Mensajes informados: 0|Reported messages: 0/);
    expect(box).not.toHaveTextContent(/msgs=|eth=|sol=/);
  });
});

import { render, screen } from "@testing-library/react";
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

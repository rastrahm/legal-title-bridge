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

import { Providers } from "@/components/Providers";
import Home from "./page";

describe("Home", () => {
  it("renders brand heading and I2 status", () => {
    render(
      <Providers>
        <Home />
      </Providers>,
    );

    expect(
      screen.getByRole("heading", { name: /Legal Title Bridge/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("home-i2")).toBeInTheDocument();
    expect(screen.getByTestId("help-home")).toBeInTheDocument();
  });

  it("reads live I2 instead of the demo 100/100 store", async () => {
    render(
      <Providers>
        <Home />
      </Providers>,
    );
    expect(await screen.findByTestId("home-i2")).toHaveTextContent(
      /Divergencia|divergence/i,
    );
    expect(screen.getByTestId("home-i2")).not.toHaveTextContent(
      /Suministros cuadran|Supplies match/i,
    );
  });
});

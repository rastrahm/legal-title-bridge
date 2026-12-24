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

import { Providers } from "@/components/Providers";

import { OperadorClient } from "./OperadorClient";

describe("OperadorClient", () => {
  it("asks to connect MetaMask instead of showing a wrong-network banner", () => {
    render(
      <Providers>
        <OperadorClient />
      </Providers>,
    );

    expect(screen.getByTestId("btn-connect-eth")).toBeInTheDocument();
    expect(screen.queryByTestId("network-banner")).not.toBeInTheDocument();
    expect(screen.queryByText(/Red incorrecta|Wrong network/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("op-need-wallet")).toHaveTextContent(/MetaMask/i);
  });
});

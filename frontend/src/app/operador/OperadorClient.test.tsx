import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
    expect(screen.queryByTestId("btn-strip-roles")).not.toBeInTheDocument();
    expect(screen.getByTestId("lab-role-notice")).toBeInTheDocument();
    expect(screen.getByTestId("form-to")).toHaveValue(
      "0x9ab4d66101876187d52895f554192be94efe94bd151ef02b71bed55a8bb81fd6",
    );
  });

  it("translates decide, transferId, and the issue footer when locale is EN", async () => {
    const user = userEvent.setup();
    render(
      <Providers>
        <OperadorClient />
      </Providers>,
    );
    await user.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByTestId("btn-decide")).toHaveTextContent(/Decide DvP/i);
    expect(screen.getByText(/transferId \(decide on-chain, operator role\)/i)).toBeInTheDocument();
    expect(screen.getByText(/issuer account in MetaMask/i)).toBeInTheDocument();
    expect(screen.queryByText("Decidir DvP")).not.toBeInTheDocument();
    expect(screen.queryByText(/rol operator/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cuenta issuer/)).not.toBeInTheDocument();
  });
});

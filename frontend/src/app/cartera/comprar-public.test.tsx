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

import CarteraComprarPage from "./comprar/page";
import CarteraVenderPage from "./vender/page";

describe("public cartera visitor state", () => {
  it("shows the lab lot instead of an empty catalog", () => {
    render(
      <Providers>
        <CarteraComprarPage />
      </Providers>,
    );
    expect(screen.getByTestId("product-listing-lab-rioja")).toBeInTheDocument();
    expect(screen.getByText(/Ejemplo lab|Lab example/i)).toBeInTheDocument();
    expect(screen.queryByText(/No hay lotes publicados|No lots listed/i)).not.toBeInTheDocument();
  });

  it("marks seller offers as lab examples, not live demo-lot state", () => {
    render(
      <Providers>
        <CarteraVenderPage />
      </Providers>,
    );
    expect(screen.getByTestId("lab-examples-offers")).toBeInTheDocument();
    expect(screen.getByTestId("request-0xcert-expired")).toHaveTextContent(
      /Ejemplo lab|Lab example/i,
    );
    expect(screen.getByTestId("lab-examples-offers")).toHaveTextContent(
      /no son el estado actual|not the current/i,
    );
  });
});

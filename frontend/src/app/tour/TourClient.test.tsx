import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wallets/env", () => ({
  isE2eLab: () => true,
}));

import { Providers } from "@/components/Providers";

import { TourClient } from "./TourClient";

describe("TourClient", () => {
  it("pins the step explanation and shows the Network panel", () => {
    render(
      <Providers>
        <TourClient step={1} />
      </Providers>,
    );

    expect(screen.getByTestId("tour-explain")).toBeInTheDocument();
    expect(screen.getByTestId("tour-explain")).toHaveTextContent(/Paso 1 de 8/i);
    expect(screen.getByTestId("network-panel")).toBeInTheDocument();
    expect(screen.getByTestId("tour-next")).toBeInTheDocument();
    expect(screen.getByText("Lote de demostración")).toBeInTheDocument();
    expect(screen.getByText("Lote Rioja 2019")).toBeInTheDocument();
  });

  it("shows live-or-demo I2 on step 5", () => {
    render(
      <Providers>
        <TourClient step={5} />
      </Providers>,
    );
    expect(screen.getByTestId("tour-i2")).toBeInTheDocument();
  });
});

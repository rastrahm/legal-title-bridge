import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wallets/env", () => ({
  isE2eLab: () => false,
}));

vi.mock("@/lib/contracts/registry-read", () => ({
  listCreatedAssetIds: vi.fn(async () => {
    throw new Error(
      'could not coalesce error (error={ "code": 4444, "message": "pruned history unavailable" }, payload={ "method": "eth_getLogs" })',
    );
  }),
}));

import { Providers } from "@/components/Providers";

import ActivosIndexPage from "./page";

describe("ActivosIndexPage", () => {
  it("does not dump raw RPC JSON when log reads fail", async () => {
    render(
      <Providers>
        <ActivosIndexPage />
      </Providers>,
    );

    expect(
      await screen.findByText(/No se pudieron leer logs on-chain|Could not read on-chain logs/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/eth_getLogs/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/payload=/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("activos-list")).toBeInTheDocument();
  });
});

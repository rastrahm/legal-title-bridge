import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wallets/env", () => ({
  isE2eLab: () => false,
}));

const listCreatedAssetIds = vi.fn(async () => {
  throw new Error(
    'could not coalesce error (error={ "code": 4444, "message": "pruned history unavailable" }, payload={ "method": "eth_getLogs" })',
  );
});

vi.mock("@/lib/contracts/registry-read", () => ({
  listCreatedAssetIds: (registry: string) => {
    void registry;
    return listCreatedAssetIds();
  },
}));

import { Providers } from "@/components/Providers";

import ActivosIndexPage from "./page";

describe("ActivosIndexPage", () => {
  beforeEach(() => {
    listCreatedAssetIds.mockReset();
    listCreatedAssetIds.mockImplementation(async () => {
      throw new Error(
        'could not coalesce error (error={ "code": 4444, "message": "pruned history unavailable" }, payload={ "method": "eth_getLogs" })',
      );
    });
  });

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

  it("shows the English loading copy when locale is EN", async () => {
    listCreatedAssetIds.mockImplementation(() => new Promise(() => undefined));
    const user = userEvent.setup();
    render(
      <Providers>
        <ActivosIndexPage />
      </Providers>,
    );
    await user.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByText(/Loading on-chain assets/i)).toBeInTheDocument();
    expect(screen.queryByText(/Cargando activos on-chain/)).not.toBeInTheDocument();
  });
});

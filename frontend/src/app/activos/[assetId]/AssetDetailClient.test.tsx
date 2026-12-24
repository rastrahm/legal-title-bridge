import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wallets/env", () => ({
  isE2eLab: () => false,
}));

vi.mock("@/lib/contracts/registry-read", () => ({
  readOnChainAssetDetail: vi.fn(async () => ({
    assetId:
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    state: "Active",
    certified: true,
    totalIssued: "5000",
    circulating: "5000",
    ledgerOk: true,
    entries: [],
    holders: [
      {
        address:
          "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        amount: "5000",
      },
    ],
  })),
}));

import { Providers } from "@/components/Providers";
import { DEMO_ASSET_ID } from "@/lib/demo/store";

import { AssetDetailClient } from "./AssetDetailClient";

describe("AssetDetailClient", () => {
  it("shows chain holders and live certification, not demo filler", async () => {
    render(
      <Providers>
        <AssetDetailClient assetId={DEMO_ASSET_ID} />
      </Providers>,
    );

    expect(await screen.findByTestId("asset-onchain-state")).toHaveTextContent(
      /circulating 5000/,
    );
    expect(screen.getByText(/0xbbbb/i)).toHaveTextContent("5000");
    expect(screen.queryByText(/0x1111/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/example\.com/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/registry — vencida/i)).not.toBeInTheDocument();
    expect(screen.getByText(/existence\+registral — vigente/i)).toBeInTheDocument();
  });
});

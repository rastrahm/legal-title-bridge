import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
    totalIssued: "2000",
    circulating: "2000",
    ledgerOk: true,
    entries: [],
    holders: [
      {
        address:
          "0x9ab4d66101876187d52895f554192be94efe94bd151ef02b71bed55a8bb81fd6",
        amount: "1995",
      },
      {
        address:
          "0xef3a9b41ba931e94a9d0c499e7c4d9aa541351dc134f85130ce8e216401ca9bb",
        amount: "5",
      },
    ],
  })),
}));

import { Providers } from "@/components/Providers";
import { DEMO_ASSET_ID } from "@/lib/demo/store";

import { AssetDetailClient } from "./AssetDetailClient";

describe("AssetDetailClient", () => {
  it("shows post-sale holders 1995 and 5 after Issued 2000", async () => {
    render(
      <Providers>
        <AssetDetailClient assetId={DEMO_ASSET_ID} />
      </Providers>,
    );

    expect(await screen.findByTestId("asset-onchain-state")).toHaveTextContent(
      "On-chain: Activo · certificado · circulante 2000",
    );
    expect(screen.getByText(/0x9ab4/i)).toHaveTextContent("1995");
    expect(screen.getByText(/0xef3a/i)).toHaveTextContent("5");
    expect(screen.queryByText(/0xbbbb/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/0x1111/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/example\.com/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/registry — vencida/i)).not.toBeInTheDocument();
    expect(screen.getByText("Existencia y estado registral — vigente")).toBeInTheDocument();
  });

  it("translates the lot sheet when locale is EN", async () => {
    const user = userEvent.setup();
    render(
      <Providers>
        <AssetDetailClient assetId={DEMO_ASSET_ID} />
      </Providers>,
    );
    expect(await screen.findByTestId("asset-onchain-state")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByTestId("asset-description")).toHaveTextContent(
      /Laboratory lot Rioja 2019|Lab lot Rioja 2019/i,
    );
    expect(screen.getByTestId("asset-onchain-state")).toHaveTextContent(
      /certified/i,
    );
    expect(screen.getByTestId("asset-onchain-state")).toHaveTextContent(
      "On-chain: Active · certified · circulating 2000",
    );
    expect(screen.getByRole("heading", { name: /Holders/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Certifications/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Existence and registry status — active")).toBeInTheDocument();
    expect(screen.queryByText(/Lote de laboratorio/)).not.toBeInTheDocument();
    expect(screen.queryByText(/certificado/)).not.toBeInTheDocument();
    expect(screen.queryByText("Titulares")).not.toBeInTheDocument();
    expect(screen.queryByText("Certificaciones")).not.toBeInTheDocument();
    expect(screen.queryByText(/vigente/)).not.toBeInTheDocument();
  });
});

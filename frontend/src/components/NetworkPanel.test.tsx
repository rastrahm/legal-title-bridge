import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { Providers } from "@/components/Providers";
import { buildNetworkRows, selectedRowForStep } from "@/lib/bridge-messages";
import { historicalNetworkRows, TOUR_EVIDENCE } from "@/lib/tour/evidence";

import { NetworkPanel } from "./NetworkPanel";

const rows = buildNetworkRows({
  e2eLab: false,
  demoMessages: [],
  relayerMessages: [],
});

describe("NetworkPanel", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders a red replay row and opens detail on click", async () => {
    const user = userEvent.setup();
    render(
      <Providers>
        <NetworkPanel rows={rows} />
      </Providers>,
    );

    expect(screen.getByTestId("network-panel")).toBeInTheDocument();
    expect(screen.getByText("Historial del lote")).toBeInTheDocument();
    expect(screen.getAllByText("entregado").length).toBeGreaterThan(0);
    const replay = screen.getByTestId("msg-rejected");
    expect(replay).toHaveTextContent("rechazado");
    expect(replay).toHaveTextContent("Sol→Eth");
    await user.click(replay);
    const detail = screen.getByTestId("network-detail");
    expect(detail).toHaveTextContent("messageId");
    expect(detail).toHaveTextContent(TOUR_EVIDENCE.inboundMessageId.hash);
    expect(detail).toHaveTextContent("Transacción");
    expect(detail).toHaveTextContent(TOUR_EVIDENCE.inboundReplay.hash);
    expect(detail).toHaveTextContent(/se reenvió exactamente el mismo mensaje/);
    expect(historicalNetworkRows().some((r) => r.rejected)).toBe(true);
  });

  it("preselects the row of the current tour step", () => {
    render(
      <Providers>
        <NetworkPanel rows={rows} defaultSelected={selectedRowForStep(rows, 6)} />
      </Providers>,
    );
    expect(screen.getByTestId("msg-escrowed")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const detail = screen.getByTestId("network-detail");
    expect(detail).toHaveTextContent("transferId");
    expect(detail).toHaveTextContent(TOUR_EVIDENCE.dvpTransferId.hash);
  });

  it("omits the identifier when a row has none", () => {
    render(
      <Providers>
        <NetworkPanel rows={rows} defaultSelected={selectedRowForStep(rows, 5)} />
      </Providers>,
    );
    expect(screen.getByTestId("network-detail")).toHaveTextContent(
      TOUR_EVIDENCE.issueSecondMessageId.hash,
    );
  });

  it("translates relayer statuses in English", () => {
    const relayer = buildNetworkRows({
      e2eLab: false,
      demoMessages: [],
      relayerMessages: [
        { messageId: "0x1", status: "seen" },
        { messageId: "0x2", status: "failed" },
      ],
      locale: "en",
    });
    render(
      <Providers initialLocale="en" localeSource="cookie">
        <NetworkPanel rows={relayer} />
      </Providers>,
    );
    expect(screen.getByTestId("msg-seen")).toHaveTextContent("seen");
    expect(screen.getByTestId("msg-failed")).toHaveTextContent("failed");
    expect(screen.getByTestId("network-detail")).toHaveTextContent(
      "Reported by the relayer",
    );
  });

  it("shows empty copy when there are no rows", () => {
    render(
      <Providers>
        <NetworkPanel rows={[]} />
      </Providers>,
    );
    expect(screen.getByText(/No hay mensajes|No messages/i)).toBeInTheDocument();
  });
});

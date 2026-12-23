import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Providers } from "@/components/Providers";
import { historicalNetworkRows } from "@/lib/tour/evidence";
import { buildNetworkRows } from "@/lib/bridge-messages";

import { NetworkPanel } from "./NetworkPanel";

describe("NetworkPanel", () => {
  it("renders a red replay row and opens detail on click", async () => {
    const user = userEvent.setup();
    const rows = buildNetworkRows({
      e2eLab: false,
      demoMessages: [],
      relayerMessages: [],
    });
    render(
      <Providers>
        <NetworkPanel rows={rows} />
      </Providers>,
    );

    expect(screen.getByTestId("network-panel")).toBeInTheDocument();
    const replay = screen.getByText(/REPLAY/i);
    expect(replay).toBeInTheDocument();
    await user.click(replay);
    expect(
      screen.getByText(/P1 replay of a processed messageId reverted/i),
    ).toBeInTheDocument();
    expect(historicalNetworkRows().some((r) => r.rejected)).toBe(true);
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

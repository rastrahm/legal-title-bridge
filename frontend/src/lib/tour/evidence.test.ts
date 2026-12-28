import { describe, expect, it } from "vitest";

import {
  evidenceAddressUrl,
  evidenceExplorerUrl,
  evidenceForStep,
  evidenceLinkHref,
  evidenceRowForStep,
  historicalNetworkRows,
  TOUR_EVIDENCE,
} from "./evidence";
import { EVIDENCE_COPY } from "./evidence-copy";

describe("tour evidence", () => {
  it("builds https explorer URLs only for complete hashes", () => {
    expect(evidenceExplorerUrl("sepolia", TOUR_EVIDENCE.issueUi.hash)).toMatch(
      /^https:\/\/sepolia\.etherscan\.io\/tx\/0x/,
    );
    expect(evidenceExplorerUrl("devnet", TOUR_EVIDENCE.applyIssue.hash)).toMatch(
      /cluster=devnet/,
    );
    expect(evidenceExplorerUrl("devnet", TOUR_EVIDENCE.dvpEscrow.hash)).toMatch(
      /RXJ3ak1YBPcJGGowLPTr9pXuyfcEUEGKXnktn29fdmY8jHoX2Nnt9N38yHdQGVoeWiZgnhVfbAbHdNr72be5d3K/,
    );
    expect(evidenceExplorerUrl("sepolia", "0xdead")).toBeNull();
    expect(evidenceExplorerUrl("devnet", "short")).toBeNull();
    expect(evidenceAddressUrl("devnet", TOUR_EVIDENCE.mint.hash)).toMatch(
      /\/address\/6HDbg/,
    );
    expect(evidenceAddressUrl("sepolia", TOUR_EVIDENCE.mint.hash)).toBeNull();
    expect(
      evidenceAddressUrl("sepolia", "0x577f3B58DF21357ED4F8AF6631d2017FAeE38389"),
    ).toMatch(/sepolia\.etherscan\.io\/address\/0x577f/);
    expect(evidenceAddressUrl("devnet", "short")).toBeNull();
  });

  it("returns hashes for certify, issue, mirror, dvp, and replay", () => {
    expect(evidenceForStep(1)[0]?.hash).toBe(TOUR_EVIDENCE.createAsset.hash);
    expect(evidenceForStep(2).map((e) => e.key)).toEqual([
      "certifyExistence",
      "certifyRegistry",
      "registerIdentity",
    ]);
    expect(evidenceForStep(2, "en")[2]?.label).toMatch(/identity registration/);
    expect(evidenceForStep(3)[0]?.hash).toBe(TOUR_EVIDENCE.issueScript.hash);
    expect(evidenceForStep(4)).toHaveLength(2);
    expect(evidenceLinkHref(evidenceForStep(4)[0]!)).toBeNull();
    expect(evidenceForStep(5)[0]?.hash).toMatch(/^dNPsfrEr/);
    expect(evidenceForStep(6)[0]?.hash).toBe(TOUR_EVIDENCE.dvpEscrow.hash);
    expect(evidenceLinkHref(evidenceForStep(6)[0]!)).toMatch(/\/tx\/RXJ3ak1Y/);
    expect(evidenceLinkHref(evidenceForStep(6)[1]!)).toMatch(/\/address\//);
    expect(evidenceForStep(7).map((e) => e.hash)).toEqual([
      TOUR_EVIDENCE.inboundAccepted.hash,
      TOUR_EVIDENCE.inboundReplay.hash,
      TOUR_EVIDENCE.inboundMessageId.hash,
    ]);
    expect(evidenceForStep(8)).toEqual([]);
  });

  it("orders rows chronologically with real UTC times", () => {
    const rows = historicalNetworkRows();
    const times = rows.map((r) => r.timeLabel);
    expect(times).toEqual([...times].sort());
    expect(rows[0]?.timeLabel).toBe("2026-11-21 16:07:12 UTC");
    expect(rows.find((r) => r.key === "issueScript")?.timeLabel).toBe(
      "2026-11-21 16:08:00 UTC",
    );
    expect(rows.at(-1)?.timeLabel).toBe("2026-12-24 13:22:38 UTC");
    for (const row of rows) {
      if (row.messageId) expect(row.messageId).toMatch(/^0x[0-9a-f]{64}$/);
    }
  });

  it("links the red replay row to the reverting second submit, not the first success", () => {
    const replay = historicalNetworkRows().find((r) => r.rejected);
    expect(replay?.hash).toBe(TOUR_EVIDENCE.inboundReplay.hash);
    expect(replay?.direction).toBe("sol_to_eth");
    expect(replay?.messageId).toBe(
      "0xb95123f4676dad57a84214edaece734cbbf1fe907c5adb85070f77a00325b0c3",
    );
    expect(replay?.quorum).toBeNull();
  });

  it("shows quorum and delivered only where delivery is proven", () => {
    const rows = historicalNetworkRows("en");
    for (const row of rows) {
      expect(row.quorum !== null).toBe(row.status === "delivered");
    }
    const dvp = rows.find((r) => r.key === "dvpEscrow");
    expect(dvp?.status).toBe("escrowed");
    expect(dvp?.idKind).toBe("transferId");
    expect(rows.find((r) => r.key === "issueUi")?.status).toBe("emitted");
    expect(rows.find((r) => r.key === "supplyAdjustment")?.messageId).toBeNull();
  });

  it("maps every step to an existing row and keeps both languages aligned", () => {
    const keys = historicalNetworkRows().map((r) => r.key);
    for (let step = 1; step <= 8; step++) {
      expect(keys).toContain(evidenceRowForStep(step));
    }
    expect(evidenceRowForStep(99)).toBe("issueScript");
    expect(Object.keys(EVIDENCE_COPY.en).sort()).toEqual(
      Object.keys(EVIDENCE_COPY.es).sort(),
    );
  });
});

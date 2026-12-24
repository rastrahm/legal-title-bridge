import { describe, expect, it } from "vitest";

import {
  evidenceAddressUrl,
  evidenceExplorerUrl,
  evidenceForStep,
  evidenceLinkHref,
  historicalNetworkRows,
  TOUR_EVIDENCE,
} from "./evidence";

describe("tour evidence", () => {
  it("builds https explorer URLs only for complete hashes", () => {
    expect(evidenceExplorerUrl("sepolia", TOUR_EVIDENCE.issueUi)).toMatch(
      /^https:\/\/sepolia\.etherscan\.io\/tx\/0x/,
    );
    expect(evidenceExplorerUrl("devnet", TOUR_EVIDENCE.applyIssue)).toMatch(
      /cluster=devnet/,
    );
    expect(evidenceExplorerUrl("devnet", TOUR_EVIDENCE.dvpEscrow)).toMatch(
      /RXJ3ak1YBPcJGGowLPTr9pXuyfcEUEGKXnktn29fdmY8jHoX2Nnt9N38yHdQGVoeWiZgnhVfbAbHdNr72be5d3K/,
    );
    expect(evidenceExplorerUrl("sepolia", "0xdead")).toBeNull();
    expect(evidenceAddressUrl("devnet", TOUR_EVIDENCE.mint)).toMatch(
      /\/address\/6HDbg/,
    );
    expect(evidenceAddressUrl("sepolia", TOUR_EVIDENCE.mint)).toBeNull();
    expect(evidenceAddressUrl("devnet", "short")).toBeNull();
  });

  it("returns hashes for certify, issue, mirror, dvp, and replay", () => {
    expect(evidenceForStep(1)).toEqual([]);
    expect(evidenceForStep(2)[0]?.hash).toBe(TOUR_EVIDENCE.registerAssertion);
    expect(evidenceForStep(3)[0]?.hash).toBe(TOUR_EVIDENCE.issueUi);
    expect(evidenceForStep(4)).toHaveLength(2);
    expect(evidenceLinkHref(evidenceForStep(4)[0]!)).toBeNull();
    expect(evidenceForStep(6)[0]?.hash).toBe(TOUR_EVIDENCE.dvpEscrow);
    expect(evidenceForStep(6)[0]?.hash.includes("…")).toBe(false);
    expect(evidenceLinkHref(evidenceForStep(6)[0]!)).toMatch(/\/tx\/RXJ3ak1Y/);
    expect(evidenceLinkHref(evidenceForStep(6)[1]!)).toMatch(/\/address\//);
    expect(evidenceForStep(7)[0]?.hash).toBe(TOUR_EVIDENCE.p1First);
    expect(evidenceForStep(8)).toEqual([]);
  });

  it("links the red replay row to the reverting second submit, not the first success", () => {
    const rows = historicalNetworkRows();
    const replay = rows.find((r) => r.rejected && r.msgType === "REPLAY");
    expect(replay?.hash).toBe(TOUR_EVIDENCE.p1Replay);
    expect(replay?.hash).not.toBe(TOUR_EVIDENCE.p1First);
    const dvp = rows.find((r) => r.msgType === "TRANSFER_REQUEST");
    expect(dvp?.hash).toBe(TOUR_EVIDENCE.dvpEscrow);
    expect(dvp?.hash.includes("…")).toBe(false);
  });
});

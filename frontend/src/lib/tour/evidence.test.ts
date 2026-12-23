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
    expect(evidenceExplorerUrl("devnet", TOUR_EVIDENCE.dvpPrefix)).toBeNull();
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
    expect(evidenceForStep(6)[0]?.hash).toBe(TOUR_EVIDENCE.dvpPrefix);
    expect(evidenceLinkHref(evidenceForStep(6)[1]!)).toMatch(/\/address\//);
    expect(evidenceForStep(7)[0]?.hash).toBe(TOUR_EVIDENCE.p1First);
    expect(evidenceForStep(8)).toEqual([]);
  });

  it("keeps a red replay row and does not invent a full DvP signature", () => {
    const rows = historicalNetworkRows();
    expect(rows.some((r) => r.rejected && r.msgType === "REPLAY")).toBe(true);
    const dvp = rows.find((r) => r.msgType === "TRANSFER_REQUEST");
    expect(dvp?.hash).toBe(TOUR_EVIDENCE.dvpPrefix);
    expect(dvp?.hash.includes("…")).toBe(true);
  });
});

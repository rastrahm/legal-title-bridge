import { describe, expect, it } from "vitest";

import { shortRpcMessage } from "./rpc-error";

describe("shortRpcMessage", () => {
  it("never returns the raw eth_getLogs JSON dump", () => {
    const raw =
      'could not coalesce error (error={ "code": 4444, "message": "pruned history unavailable" }, payload={ "method": "eth_getLogs" })';
    const short = shortRpcMessage(raw);
    expect(short.toLowerCase()).not.toContain("eth_getlogs");
    expect(short).not.toContain("payload");
    expect(short.length).toBeLessThan(80);
  });
});

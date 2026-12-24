import { describe, expect, it } from "vitest";

import { createDemoState, DEMO_ASSET_ID } from "./store";

describe("createDemoState", () => {
  it("does not use example.com filler metadata for the lab lot", () => {
    const asset = createDemoState().assets[DEMO_ASSET_ID];
    expect(asset?.description ?? "").not.toMatch(/example\.com/i);
  });
});

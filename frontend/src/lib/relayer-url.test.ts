import { describe, expect, it } from "vitest";

import { resolveRelayerBaseUrl } from "./relayer-url";

describe("resolveRelayerBaseUrl", () => {
  it("prefers NEXT_PUBLIC_RELAYER_URL and strips a trailing slash", () => {
    expect(
      resolveRelayerBaseUrl({
        NEXT_PUBLIC_RELAYER_URL: "http://127.0.0.1:3101/",
        NEXT_PUBLIC_RELAYER_STATUS_URL: "http://127.0.0.1:3999",
      }),
    ).toBe("http://127.0.0.1:3101");
  });

  it("falls back to NEXT_PUBLIC_RELAYER_STATUS_URL", () => {
    expect(
      resolveRelayerBaseUrl({
        NEXT_PUBLIC_RELAYER_STATUS_URL: "http://127.0.0.1:3102/",
      }),
    ).toBe("http://127.0.0.1:3102");
  });

  it("returns null when neither env is set", () => {
    expect(resolveRelayerBaseUrl({})).toBeNull();
  });
});

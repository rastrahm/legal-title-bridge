import { afterEach, describe, expect, it } from "vitest";

import { resolveRelayerBaseUrl } from "./relayer-url";

const ORIGINAL_RELAYER_URL = process.env.NEXT_PUBLIC_RELAYER_URL;
const ORIGINAL_RELAYER_STATUS_URL = process.env.NEXT_PUBLIC_RELAYER_STATUS_URL;

afterEach(() => {
  restoreEnv("NEXT_PUBLIC_RELAYER_URL", ORIGINAL_RELAYER_URL);
  restoreEnv("NEXT_PUBLIC_RELAYER_STATUS_URL", ORIGINAL_RELAYER_STATUS_URL);
});

function restoreEnv(name: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[name];
    return;
  }
  process.env[name] = value;
}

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

  it("reads baked NEXT_PUBLIC_RELAYER_URL from process.env when called with no override", () => {
    process.env.NEXT_PUBLIC_RELAYER_URL = "https://demo.rastrahm.site/";
    process.env.NEXT_PUBLIC_RELAYER_STATUS_URL = "http://127.0.0.1:3999";
    expect(resolveRelayerBaseUrl()).toBe("https://demo.rastrahm.site");
  });

  it("falls back to baked NEXT_PUBLIC_RELAYER_STATUS_URL from process.env", () => {
    delete process.env.NEXT_PUBLIC_RELAYER_URL;
    process.env.NEXT_PUBLIC_RELAYER_STATUS_URL = "https://demo.rastrahm.site/";
    expect(resolveRelayerBaseUrl()).toBe("https://demo.rastrahm.site");
  });
});

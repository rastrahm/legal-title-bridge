import { describe, expect, it } from "vitest";

import { buildContentSecurityPolicy, createCspNonce } from "./csp";

describe("createCspNonce", () => {
  it("returns a unique base64 token per call", () => {
    const a = createCspNonce();
    const b = createCspNonce();
    expect(a).toMatch(/^[A-Za-z0-9+/=]+$/);
    expect(b).toMatch(/^[A-Za-z0-9+/=]+$/);
    expect(a).not.toBe(b);
  });
});

describe("buildContentSecurityPolicy", () => {
  it("allows Next.js inline boot scripts via nonce and keeps frame guards", () => {
    const nonce = "dGVzdC1ub25jZQ==";
    const csp = buildContentSecurityPolicy({ nonce, isDev: false });

    expect(csp).toContain(`script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it("keeps lab RPC connect-src and allows eval only in development", () => {
    const csp = buildContentSecurityPolicy({
      nonce: "abc",
      isDev: true,
    });

    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("https://ethereum-sepolia-rpc.publicnode.com");
    expect(csp).toContain("https://api.devnet.solana.com");
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  });
});

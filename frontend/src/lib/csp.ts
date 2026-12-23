/**
 * Content-Security-Policy helpers for Next.js App Router.
 * Production uses a per-request nonce so inline boot scripts can hydrate
 * without `'unsafe-inline'` (W1).
 */

export interface CspBuildOptions {
  nonce: string;
  isDev: boolean;
}

/**
 * Fresh CSP nonce (base64). Must be unique and unpredictable per request.
 */
export function createCspNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString("base64");
}

/**
 * Build the CSP header value. Script policy stays nonce-based in every env.
 */
export function buildContentSecurityPolicy({
  nonce,
  isDev,
}: CspBuildOptions): string {
  const scriptSrc = [
    "script-src 'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    isDev ? "'unsafe-eval'" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    // Testnet reads need public RPCs; localhost stays for the lab stack.
    "connect-src 'self' http://127.0.0.1:* http://localhost:* ws://127.0.0.1:* ws://localhost:* https://api.devnet.solana.com wss://api.devnet.solana.com https://ethereum-sepolia-rpc.publicnode.com",
  ].join("; ");
}

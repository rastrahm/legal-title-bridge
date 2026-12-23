/**
 * Lab / E2E wallet mode — Playwright enables the flag via env (value one) on local network.
 */

/** True when the frontend runs under Playwright (stub wallets, no extensions). */
export function isE2eLab(): boolean {
  return process.env.NEXT_PUBLIC_E2E === "1";
}

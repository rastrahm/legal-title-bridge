/**
 * Relayer GET base URL. Accepts either env name used in lab / docs.
 * Never treated as chain truth (D14 / W6).
 */

/**
 * Prefer NEXT_PUBLIC_RELAYER_URL; fall back to NEXT_PUBLIC_RELAYER_STATUS_URL.
 */
export function resolveRelayerBaseUrl(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const primary = env.NEXT_PUBLIC_RELAYER_URL?.trim();
  if (primary) return primary.replace(/\/$/, "");
  const alt = env.NEXT_PUBLIC_RELAYER_STATUS_URL?.trim();
  if (alt) return alt.replace(/\/$/, "");
  return null;
}

/**
 * Relayer GET base URL. Accepts either env name used in lab / docs.
 * Never treated as chain truth (D14 / W6).
 *
 * Default lookup uses static `process.env.NEXT_PUBLIC_*` member access so
 * Next.js can inline the values into the client bundle at build time.
 * Passing `process.env` as an object leaves the browser with an empty env.
 */

/**
 * Prefer NEXT_PUBLIC_RELAYER_URL; fall back to NEXT_PUBLIC_RELAYER_STATUS_URL.
 *
 * @param env Optional override for tests. Omit in app code so Next can bake URLs.
 */
export function resolveRelayerBaseUrl(
  env?: Record<string, string | undefined>,
): string | null {
  const source = env ?? {
    NEXT_PUBLIC_RELAYER_URL: process.env.NEXT_PUBLIC_RELAYER_URL,
    NEXT_PUBLIC_RELAYER_STATUS_URL: process.env.NEXT_PUBLIC_RELAYER_STATUS_URL,
  };
  const primary = source.NEXT_PUBLIC_RELAYER_URL?.trim();
  if (primary) return primary.replace(/\/$/, "");
  const alt = source.NEXT_PUBLIC_RELAYER_STATUS_URL?.trim();
  if (alt) return alt.replace(/\/$/, "");
  return null;
}

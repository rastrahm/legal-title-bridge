/**
 * Visitor-safe RPC error text. Never echo coalesced JSON-RPC payloads.
 */

/** True when the message looks like a raw ethers/RPC dump. */
export function looksLikeRawRpcDump(raw: string): boolean {
  const lower = raw.toLowerCase();
  return (
    lower.includes("eth_getlogs") ||
    lower.includes("could not coalesce") ||
    lower.includes("payload=") ||
    lower.includes('"code"') ||
    lower.includes("pruned history")
  );
}

/**
 * Short RPC failure string. Callers should prefer i18n copy for the UI.
 */
export function shortRpcMessage(raw: string): string {
  if (looksLikeRawRpcDump(raw)) {
    return "RPC logs unavailable";
  }
  const firstLine = raw.split(/\r?\n/)[0]?.trim() ?? raw;
  if (firstLine.length > 72) {
    return `${firstLine.slice(0, 69)}…`;
  }
  return firstLine;
}

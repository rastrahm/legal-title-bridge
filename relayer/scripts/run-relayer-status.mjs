/**
 * Minimal TESTNET relayer process: status API only (GET /status, /messages).
 * Canonical copy — `scripts/testnet/run-relayer-status.mjs` is a thin wrapper.
 * Periodically publishes a read-only I2 snapshot. Nothing is signed or sent.
 *
 * Usage:
 *   RELAYER_ID=1 PORT=3101 node relayer/scripts/run-relayer-status.mjs
 *   RELAYER_ADDRESS=0x… node relayer/scripts/run-relayer-status.mjs  (no key file)
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { computeAddress, getAddress, SigningKey } from "ethers";

import { loadI2Snapshot } from "./load-i2-snapshot.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");
const id = process.env.RELAYER_ID || "1";
const port = Number(process.env.PORT || 3100 + Number(id));

/** Public relayer address; the key file is only read to derive it. */
function relayerAddress() {
  if (process.env.RELAYER_ADDRESS) return getAddress(process.env.RELAYER_ADDRESS);
  const pk = JSON.parse(readFileSync(resolve(ROOT, `secrets/relayers/${id}.json`), "utf8")).private_key;
  return computeAddress(new SigningKey(pk).publicKey);
}

const address = relayerAddress();
const deployment = JSON.parse(
  readFileSync(resolve(ROOT, "shared/deployments/sepolia-devnet.json"), "utf8"),
);

const snapshotConfig = {
  ethRpcUrl: process.env.RELAYER_ETH_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
  solRpcUrl: process.env.RELAYER_SOL_RPC_URL || "https://api.devnet.solana.com",
  titleRegistry: deployment.ethereum.titleRegistry,
  assetId: `0x${"aa".repeat(32)}`,
  mint: deployment.evidence.mint,
};
const intervalMs = Math.max(5_000, Number(process.env.I2_INTERVAL_MS || 60_000));

let poller = null;
try {
  const { readI2Snapshot, startI2SnapshotPoller } = await loadI2Snapshot();
  poller = startI2SnapshotPoller(
    () => readI2Snapshot(snapshotConfig),
    intervalMs,
    (err) => console.warn(`relayer-${id} I2 snapshot failed: ${err instanceof Error ? err.message : err}`),
  );
} catch (err) {
  console.warn(`relayer-${id} I2 snapshot disabled: ${err instanceof Error ? err.message : err}`);
}

const payload = {
  ok: true,
  relayerId: Number(id),
  address,
  network: "sepolia-devnet",
  bridgeEndpoint: deployment.ethereum.bridgeEndpoint,
  solanaProgram: deployment.solana.programId,
  messageCount: 0,
  source: "relayer",
};

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store",
};

const server = createServer((req, res) => {
  if (req.method !== "GET") {
    res.writeHead(405, { Allow: "GET", "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "method_not_allowed", allowed: ["GET"] }));
    return;
  }
  const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);
  if (url.pathname === "/status" || url.pathname === "/messages") {
    res.writeHead(200, headers);
    res.end(
      JSON.stringify(
        url.pathname === "/messages"
          ? { source: "relayer", messages: [] }
          : { ...payload, reconcile: poller?.current() ?? null },
      ),
    );
    return;
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not_found" }));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`relayer-${id} ${address} status http://127.0.0.1:${port}/status`);
});

/**
 * Sepolia P1 + R5b attack evidence (Node 22 + ethers).
 * Canonical copy — `scripts/testnet/attacks-p1-r5b.mjs` is a thin wrapper.
 * P1: submitInbound twice with same wire → second reverts MessageAlreadyProcessed (or first fails domain/title).
 * R5b: quorum with non-relayer signature → InvalidQuorum; proposeRotateRelayers to remove r3 (execute after 1d).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import {
  Contract,
  JsonRpcProvider,
  Wallet,
  getBytes,
  hexlify,
  AbiCoder,
} from "ethers";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { addresses, encode, messageIdOfWire, signingDigest, transferRequestFromEvent } from "../../shared/src/index.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");
const require = createRequire(resolve(ROOT, "solana/package.json"));
const { PublicKey } = require("@solana/web3.js");

function loadPk(path) {
  return JSON.parse(readFileSync(path, "utf8")).private_key;
}

function buildTransferRequestWire() {
  const prog = new PublicKey(addresses["sepolia-devnet"].solana);
  const fill = (byte) => new Uint8Array(32).fill(byte);
  // Synthetic event; the high nonce range stays clear of real Solana outbound nonces.
  const packet = transferRequestFromEvent(
    {
      transferId: fill(0x11),
      seller: fill(0xbb),
      buyer: fill(0xcc),
      amount: 10n,
      paymentMint: fill(0x22),
      paymentAmount: 1n,
      deadline: BigInt(Math.floor(Date.now() / 1000) + 86400),
      travelRuleHash: fill(0x33),
      nonce: (1n << 63n) + BigInt(Date.now()),
    },
    { srcChain: 100002n, dstChain: 11155111n, emitter: prog.toBytes(), epoch: 1n },
  );
  const wire = encode(packet);
  return { wire, mid: messageIdOfWire(wire), digest: signingDigest(packet) };
}

function sortSigs(wallets, digest) {
  const pairs = wallets.map((w) => ({
    addr: w.address.toLowerCase(),
    sig: w.signingKey.sign(digest).serialized,
  }));
  pairs.sort((a, b) => (a.addr < b.addr ? -1 : 1));
  return pairs.map((p) => p.sig);
}

const ENDPOINT = addresses["sepolia-devnet"].bridgeEndpoint;
const ABI = [
  "function submitInbound(bytes wire, bytes[] signatures)",
  "function proposeRotateRelayers(address[] newSet, uint256 newThreshold)",
  "function processed(bytes32 messageId) view returns (bool)",
  "error MessageAlreadyProcessed(bytes32 messageId)",
  "error InvalidQuorum()",
];

async function main() {
  mkdirSync(resolve(ROOT, "secrets/deploy"), { recursive: true });
  const rpc = process.env.SEPOLIA_RPC_URL;
  if (!rpc) throw new Error("SEPOLIA_RPC_URL required");
  const provider = new JsonRpcProvider(rpc);
  const deployer = new Wallet(loadPk(resolve(ROOT, "secrets/roles/deployer.json")), provider);
  const admin = new Wallet(loadPk(resolve(ROOT, "secrets/roles/admin.json")), provider);
  const r1 = new Wallet(loadPk(resolve(ROOT, "secrets/relayers/1.json")), provider);
  const r2 = new Wallet(loadPk(resolve(ROOT, "secrets/relayers/2.json")), provider);
  const r3 = new Wallet(loadPk(resolve(ROOT, "secrets/relayers/3.json")), provider);

  const ep = new Contract(ENDPOINT, ABI, deployer);
  const { wire, mid, digest } = buildTransferRequestWire();
  const wireHex = hexlify(wire);
  const midHex = hexlify(mid);
  console.log("messageId", midHex);

  const fee = { maxFeePerGas: 50_000_000_000n, maxPriorityFeePerGas: 2_000_000_000n, gasLimit: 3_000_000n };
  const report = { messageId: midHex, p1: {}, r5b: {} };

  const sigsOk = sortSigs([r1, r2], digest);
  console.log("[P1] first submitInbound");
  try {
    const tx = await ep.submitInbound(wireHex, sigsOk, fee);
    const rc = await tx.wait();
    report.p1.first = { hash: rc.hash, status: rc.status };
    console.log("first", rc.hash, "status", rc.status);
  } catch (e) {
    report.p1.first = { error: String(e.shortMessage || e.message || e).slice(0, 300) };
    console.log("first reverted (may be OK if title rejects):", report.p1.first.error);
  }

  console.log("[P1] replay submitInbound");
  try {
    const tx = await ep.submitInbound(wireHex, sigsOk, fee);
    const rc = await tx.wait();
    report.p1.replay = { hash: rc.hash, status: rc.status, unexpectedSuccess: true };
  } catch (e) {
    report.p1.replay = {
      rejected: true,
      error: String(e.shortMessage || e.message || e).slice(0, 400),
    };
    console.log("replay rejected:", report.p1.replay.error);
  }

  const processed = await ep.processed(midHex);
  report.p1.processed = processed;
  console.log("processed=", processed);

  console.log("[R5b] 1 valid + 1 non-relayer");
  const sigsBad = sortSigs([r1, deployer], digest);
  try {
    const tx = await ep.submitInbound(wireHex, sigsBad, fee);
    const rc = await tx.wait();
    report.r5b.badSig = { hash: rc.hash, status: rc.status, unexpectedSuccess: true };
  } catch (e) {
    report.r5b.badSig = {
      rejected: true,
      error: String(e.shortMessage || e.message || e).slice(0, 400),
    };
    console.log("badSig rejected:", report.r5b.badSig.error);
  }

  console.log("[R5b] proposeRotateRelayers (r3 → deployer); execute after 1 day");
  const epAdmin = ep.connect(admin);
  try {
    const tx = await epAdmin.proposeRotateRelayers(
      [r1.address, r2.address, deployer.address],
      2,
      { ...fee, gasLimit: 500_000n },
    );
    const rc = await tx.wait();
    report.r5b.proposeRotate = { hash: rc.hash, status: rc.status };
    console.log("proposeRotate", rc.hash, rc.status);
  } catch (e) {
    report.r5b.proposeRotate = { error: String(e.shortMessage || e.message || e).slice(0, 300) };
    console.log("proposeRotate:", report.r5b.proposeRotate.error);
  }

  const out = resolve(ROOT, "secrets/deploy/attacks-eth.json");
  writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
  console.log("wrote", out);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

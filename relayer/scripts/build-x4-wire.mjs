/**
 * Build epoch-1 TRANSFER_REQUEST wire + digest for X4 (run from repo with NODE_PATH=relayer/node_modules).
 * Canonical copy — `scripts/testnet/build-x4-wire.mjs` is a thin wrapper.
 */
import { createRequire } from "module";
import { hexlify } from "ethers";
import { addresses, encode, messageIdOfWire, signingDigest, transferRequestFromEvent } from "../../shared/src/index.ts";

const require = createRequire(new URL("../../solana/package.json", import.meta.url));
const { PublicKey } = require("@solana/web3.js");

const prog = new PublicKey(addresses["sepolia-devnet"].solana);
const fill = (byte) => new Uint8Array(32).fill(byte);
const packet = transferRequestFromEvent(
  {
    transferId: fill(0x44),
    seller: fill(0xbb),
    buyer: fill(0xcc),
    amount: 10n,
    paymentMint: fill(0x22),
    paymentAmount: 1n,
    deadline: BigInt(Math.floor(Date.now() / 1000) + 86400),
    travelRuleHash: fill(0x33),
    nonce: (1n << 63n) + BigInt(Date.now()),
  },
  {
    srcChain: 100002n,
    dstChain: 11155111n,
    emitter: prog.toBytes(),
    epoch: 1n, // OLD epoch for X4
  },
);
const wire = encode(packet);
process.stdout.write(
  JSON.stringify({
    wire: hexlify(wire),
    mid: hexlify(messageIdOfWire(wire)),
    digest: hexlify(signingDigest(packet)),
  }),
);

/**
 * Local test helpers: shared v2 codec access, relayer quorum signing and
 * an in-process anvil deployment of the Ethereum side.
 */
import { spawn, execFileSync, ChildProcess } from "child_process";
import { existsSync, readFileSync } from "fs";
import { createServer } from "net";
import { homedir } from "os";
import { resolve } from "path";
import { PublicKey, Secp256k1Program, TransactionInstruction } from "@solana/web3.js";
import {
  Contract,
  ContractFactory,
  Interface,
  JsonRpcProvider,
  SigningKey,
  computeAddress,
  getBytes,
  hexlify,
  keccak256,
  zeroPadValue,
} from "ethers";
import {
  MsgType,
  NONCE_OFFSET,
  PACKET_VERSION,
  USED_NONCE_SEED,
  decode,
  encode,
  encodeDecisionPayload,
  encodeForcedPayload,
  encodeIssuePayload,
  messageIdOfWire,
  nonceSeed,
  secp256k1QuorumData,
  signingDigest,
  transferRequestFromEvent,
} from "../../shared/src/index";
import type { Packet, TransferRequestedEvent } from "../../shared/src/index";

export {
  MsgType,
  NONCE_OFFSET,
  PACKET_VERSION,
  decode,
  encode,
  encodeDecisionPayload,
  encodeForcedPayload,
  encodeIssuePayload,
  messageIdOfWire,
  transferRequestFromEvent,
};
export type { Packet, TransferRequestedEvent };

const ROOT = resolve(__dirname, "../..");

export function relayerKey(byte: number): SigningKey {
  return new SigningKey(hexlify(Buffer.alloc(32, byte)));
}

export function relayerAddress(key: SigningKey): number[] {
  return Array.from(getBytes(computeAddress(key.publicKey)));
}

export function usedNoncePda(programId: PublicKey, nonce: bigint): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(USED_NONCE_SEED), Buffer.from(nonceSeed(nonce))],
    programId,
  )[0];
}

export function processedPda(programId: PublicKey, messageId: Uint8Array): PublicKey {
  return PublicKey.findProgramAddressSync([Buffer.from("processed"), Buffer.from(messageId)], programId)[0];
}

/** One secp256k1 instruction carrying every relayer signature over the packet digest. */
export function quorumInstruction(packet: Packet, keys: SigningKey[], instructionIndex = 0): TransactionInstruction {
  const digest = signingDigest(packet);
  // The secp256k1 precompile verifies the signature over keccak256(message).
  const signed = keccak256(digest);
  const signers = keys.map((key) => {
    const sig = key.sign(signed);
    return {
      ethAddress: Uint8Array.from(relayerAddress(key)),
      r: getBytes(sig.r),
      s: getBytes(sig.s),
      yParity: sig.yParity,
    };
  });
  const data = Buffer.from(secp256k1QuorumData(digest, signers, instructionIndex));
  return new TransactionInstruction({ programId: Secp256k1Program.programId, keys: [], data });
}

/** Ethereum signatures ordered by ascending signer address. */
export function ethQuorum(packet: Packet, keys: SigningKey[]): string[] {
  const digest = signingDigest(packet);
  return [...keys]
    .sort((a, b) => (BigInt(computeAddress(a.publicKey)) < BigInt(computeAddress(b.publicKey)) ? -1 : 1))
    .map((k) => k.sign(digest).serialized);
}

type AnchorNumber = { toString(): string };

/** Normalize the Anchor-decoded `TransferRequested` event. */
export function fromAnchorTransferRequested(ev: {
  transferId: number[];
  seller: PublicKey;
  buyer: PublicKey;
  amount: AnchorNumber;
  paymentMint: PublicKey;
  paymentAmount: AnchorNumber;
  deadline: AnchorNumber;
  travelRuleHash: number[];
  nonce: AnchorNumber;
}): TransferRequestedEvent {
  return {
    transferId: Uint8Array.from(ev.transferId),
    seller: ev.seller.toBytes(),
    buyer: ev.buyer.toBytes(),
    amount: BigInt(ev.amount.toString()),
    paymentMint: ev.paymentMint.toBytes(),
    paymentAmount: BigInt(ev.paymentAmount.toString()),
    deadline: BigInt(ev.deadline.toString()),
    travelRuleHash: Uint8Array.from(ev.travelRuleHash),
    nonce: BigInt(ev.nonce.toString()),
  };
}

function foundryBin(name: string): string {
  const local = resolve(homedir(), ".foundry/bin", name);
  return existsSync(local) ? local : name;
}

function artifact(name: string): { abi: unknown[]; bytecode: { object: string } } {
  const path = resolve(ROOT, "out", `${name}.sol`, `${name}.json`);
  if (!existsSync(path)) execFileSync(foundryBin("forge"), ["build"], { cwd: ROOT, stdio: "ignore" });
  return JSON.parse(readFileSync(path, "utf8"));
}

function freePort(): Promise<number> {
  return new Promise((ok, fail) => {
    const srv = createServer();
    srv.on("error", fail);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      srv.close(() => ok(typeof addr === "object" && addr ? addr.port : 8545));
    });
  });
}

export type EthLab = {
  provider: JsonRpcProvider;
  endpoint: Contract;
  titles: Contract;
  emitter: Uint8Array;
  verifyHolder(holder: Uint8Array): Promise<void>;
  issue(amount: bigint, holder: Uint8Array): Promise<Uint8Array>;
  forcedTransfer(from: Uint8Array, to: Uint8Array, amount: bigint, resolution: Uint8Array): Promise<Uint8Array>;
  redeemInKind(holder: Uint8Array, amount: bigint, resolution: Uint8Array): Promise<Uint8Array>;
  submitInbound(wire: Uint8Array, sigs: string[]): Promise<void>;
  decide(transferId: Uint8Array): Promise<Uint8Array>;
  rotateRelayers(keys: SigningKey[]): Promise<void>;
  stop(): void;
};

/** Start anvil and deploy the full Ethereum bridge for one asset. */
export async function startEthLab(opts: {
  assetId: Uint8Array;
  programId: PublicKey;
  relayers: SigningKey[];
  ethChain: bigint;
  solChain: bigint;
}): Promise<EthLab> {
  const port = await freePort();
  const anvil: ChildProcess = spawn(foundryBin("anvil"), ["--port", String(port), "--silent"], { stdio: "ignore" });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      });
      if (res.ok) break;
    } catch {
      // anvil still starting
    }
    if (i > 100) throw new Error("anvil did not start");
    await new Promise((r) => setTimeout(r, 100));
  }
  const provider = new JsonRpcProvider(url, undefined, { cacheTimeout: -1 });
  provider.pollingInterval = 50;
  const [admin, guardian, issuer, operator, court] = await Promise.all(
    [0, 1, 2, 3, 4].map((i) => provider.getSigner(i)),
  );
  const verifier = relayerKey(0xa1);
  const certifier = relayerKey(0xa2);
  const addr = (k: SigningKey) => computeAddress(k.publicKey);
  const assetId = hexlify(opts.assetId);

  const deploy = async (name: string, args: unknown[]) => {
    const a = artifact(name);
    const c = await new ContractFactory(a.abi as never, a.bytecode.object, admin).deploy(...args);
    await c.waitForDeployment();
    return new Contract(await c.getAddress(), a.abi as never, admin);
  };
  const send = async (c: Contract, signer: typeof admin, fn: string, args: unknown[]) => {
    const tx = await (c.connect(signer) as Contract).getFunction(fn)(...args);
    return tx.wait();
  };

  const identity = await deploy("IdentityRegistry", [admin.address, addr(verifier)]);
  const attestation = await deploy("AttestationRegistry", [admin.address, [addr(certifier)], 1]);
  const titles = await deploy("TitleRegistry", [
    admin.address,
    issuer.address,
    operator.address,
    court.address,
    await identity.getAddress(),
    await attestation.getAddress(),
  ]);
  const endpoint = await deploy("BridgeEndpoint", [
    admin.address,
    guardian.address,
    opts.relayers.map(addr),
    2,
    opts.ethChain,
    opts.solChain,
    hexlify(opts.programId.toBytes()),
    assetId,
    0,
    1_000_000,
    10_000,
  ]);
  await send(endpoint, admin, "setTitleRegistry", [await titles.getAddress()]);
  await send(titles, admin, "setBridgeEndpoint", [await endpoint.getAddress()]);

  const expiry = BigInt(Math.floor(Date.now() / 1000) + 365 * 24 * 3600);
  for (const kind of [0, 1]) {
    const digest = await attestation.getFunction("hashAttestation")(assetId, kind, expiry);
    await send(attestation, admin, "attest", [assetId, kind, expiry, certifier.sign(digest).serialized]);
  }
  await send(titles, issuer, "createAsset", [assetId]);

  const outbound = (receipt: { logs: Array<{ address: string; topics: readonly string[]; data: string }> }) => {
    for (const log of receipt.logs) {
      const parsed = endpoint.interface.parseLog(log);
      if (parsed?.name === "OutboundEmitted") return getBytes(parsed.args.wire as string);
    }
    throw new Error("OutboundEmitted missing");
  };

  return {
    provider,
    endpoint,
    titles,
    emitter: getBytes(zeroPadValue(await endpoint.getAddress(), 32)),
    async verifyHolder(holder) {
      const assertion = { holder: hexlify(holder), country: 724, investorType: 1, expiry };
      const digest = await identity.getFunction("hashAssertion")(assertion);
      await send(identity, admin, "registerAssertion", [assertion, verifier.sign(digest).serialized]);
    },
    async issue(amount, holder) {
      return outbound(await send(titles, issuer, "issue", [assetId, amount, hexlify(holder)]));
    },
    async forcedTransfer(from, to, amount, resolution) {
      return outbound(
        await send(titles, court, "forcedTransfer", [
          assetId,
          hexlify(from),
          hexlify(to),
          amount,
          hexlify(resolution),
          hexlify(new Uint8Array(32)),
        ]),
      );
    },
    async redeemInKind(holder, amount, resolution) {
      return outbound(await send(titles, court, "redeemInKind", [assetId, hexlify(holder), amount, hexlify(resolution)]));
    },
    async submitInbound(wire, sigs) {
      try {
        await send(endpoint, admin, "submitInbound", [hexlify(wire), sigs]);
      } catch (e: any) {
        const errors = new Interface(artifact("BridgeErrors").abi as never);
        const parsed = typeof e?.data === "string" ? errors.parseError(e.data) : null;
        if (parsed) throw new Error(parsed.name);
        throw e;
      }
    },
    async decide(transferId) {
      return outbound(await send(titles, operator, "decide", [hexlify(transferId)]));
    },
    async rotateRelayers(keys) {
      await send(endpoint, admin, "proposeRotateRelayers", [keys.map(addr), 2]);
      await send(endpoint, admin, "executeRotateRelayers", []);
    },
    stop() {
      provider.destroy();
      anvil.kill();
    },
  };
}

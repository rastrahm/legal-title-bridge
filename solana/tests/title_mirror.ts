import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import {
  Keypair,
  PublicKey,
  SystemProgram,
  SYSVAR_INSTRUCTIONS_PUBKEY,
  SYSVAR_RENT_PUBKEY,
  Transaction,
} from "@solana/web3.js";
import {
  TOKEN_2022_PROGRAM_ID,
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  createMint,
  createAccount,
  mintTo,
  approve,
  getAccount,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { expect } from "chai";
import { createHash } from "crypto";
import { TitleMirror } from "../target/types/title_mirror";
import {
  EthLab,
  MsgType,
  NONCE_OFFSET,
  PACKET_VERSION,
  Packet,
  decode,
  encode,
  encodeDecisionPayload,
  encodeForcedPayload,
  encodeIssuePayload,
  ethQuorum,
  fromAnchorTransferRequested,
  messageIdOfWire,
  processedPda,
  quorumInstruction,
  relayerAddress,
  relayerKey,
  startEthLab,
  transferRequestFromEvent,
  usedNoncePda,
} from "../test-helpers/bridge";

/** Anchor IDL `bytes` expects `Buffer`; Node 22 typings use `Buffer<ArrayBuffer>` (IDE mismatch). */
function asAnchorBytes(data: Uint8Array): Buffer {
  return Buffer.from(data) as Buffer;
}

describe("title_mirror", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.titleMirror as Program<TitleMirror>;
  const admin = (provider.wallet as anchor.Wallet).payer;
  const CONFIG_SEED = Buffer.from("config");
  const ASSET_SEED = Buffer.from("asset");
  const PERMANENT_DELEGATE_SEED = Buffer.from("permanent_delegate");
  const ESCROW_AUTHORITY_SEED = Buffer.from("escrow_authority");
  const ESCROW_SEED = Buffer.from("escrow");

  let ethEndpoint: Uint8Array;
  let eth: EthLab;
  const labAssetId = createHash("sha256").update("lot-v2").digest();
  const localChain = new anchor.BN(100001);
  const remoteChain = new anchor.BN(31337);

  function ethAddr(byte: number): number[] {
    return Array(20).fill(byte);
  }

  function configPda(): PublicKey {
    return PublicKey.findProgramAddressSync([CONFIG_SEED], program.programId)[0];
  }

  function assetPda(assetId: Buffer): PublicKey {
    return PublicKey.findProgramAddressSync([ASSET_SEED, assetId], program.programId)[0];
  }

  const initialKeys = [1, 2, 3].map(relayerKey);
  const rotatedKeys = [4, 5, 6].map(relayerKey);
  const relayers = initialKeys.map(relayerAddress);
  let activeKeys = initialKeys;
  let syntheticNonce = 1_000_000n;

  before(async () => {
    eth = await startEthLab({
      assetId: labAssetId,
      programId: program.programId,
      relayers: initialKeys,
      ethChain: 31337n,
      solChain: 100001n,
    });
    ethEndpoint = eth.emitter;
  });

  after(() => eth?.stop());

  async function inboundPacket(msgType: MsgType, payload: Uint8Array, nonce?: bigint): Promise<Packet> {
    const cfg = await program.account.config.fetch(configPda());
    return {
      version: PACKET_VERSION,
      srcChain: 31337n,
      dstChain: 100001n,
      emitter: ethEndpoint,
      epoch: BigInt(cfg.epoch.toString()),
      nonce: nonce ?? ++syntheticNonce,
      msgType,
      payload,
    };
  }

  function nonceOf(wire: Uint8Array): bigint {
    return Buffer.from(wire).readBigUInt64BE(NONCE_OFFSET);
  }

  async function sendWithQuorum(
    ix: anchor.web3.TransactionInstruction,
    packet: Packet,
    keys = activeKeys.slice(0, 2),
  ): Promise<string> {
    return provider.sendAndConfirm(new Transaction().add(quorumInstruction(packet, keys), ix));
  }

  async function applyIssueWire(
    wire: Uint8Array,
    lot: { assetId: Buffer; mint: PublicKey; permanentDelegate: PublicKey },
    destination: PublicKey,
    opts: { packet?: Packet; usedNonce?: PublicKey } = {},
  ): Promise<string> {
    const mid = messageIdOfWire(wire);
    const ix = await program.methods
      .applyIssue(Array.from(mid), asAnchorBytes(wire))
      .accountsPartial({
        payer: admin.publicKey,
        config: configPda(),
        asset: assetPda(lot.assetId),
        mint: lot.mint,
        permanentDelegate: lot.permanentDelegate,
        destination,
        processed: processedPda(program.programId, mid),
        usedNonce: opts.usedNonce ?? usedNoncePda(program.programId, nonceOf(wire)),
        instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .instruction();
    return sendWithQuorum(ix, opts.packet ?? decode(wire));
  }

  async function applyForcedWire(
    wire: Uint8Array,
    lot: { assetId: Buffer; mint: PublicKey; permanentDelegate: PublicKey },
    source: PublicKey,
    destination: PublicKey,
  ): Promise<string> {
    const mid = messageIdOfWire(wire);
    const ix = await program.methods
      .applyForcedTransfer(Array.from(mid), asAnchorBytes(wire))
      .accountsPartial({
        payer: admin.publicKey,
        config: configPda(),
        asset: assetPda(lot.assetId),
        mint: lot.mint,
        permanentDelegate: lot.permanentDelegate,
        sourceTitleAta: source,
        destinationTitleAta: destination,
        processed: processedPda(program.programId, mid),
        usedNonce: usedNoncePda(program.programId, nonceOf(wire)),
        instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .instruction();
    return sendWithQuorum(ix, decode(wire));
  }

  async function expectReject(promise: Promise<unknown>, pattern: RegExp): Promise<void> {
    try {
      await promise;
    } catch (e: any) {
      const logs = Array.isArray(e?.logs) ? e.logs.join("\n") : "";
      expect(`${String(e)}\n${logs}`).to.match(pattern);
      return;
    }
    expect.fail(`expected rejection matching ${pattern}`);
  }

  it("initialize_config with valid threshold", async () => {
    await program.methods
      .initializeConfig({
        ethEndpoint: Array.from(ethEndpoint),
        localChainId: localChain,
        remoteChainId: remoteChain,
        threshold: 2,
        relayers,
        hardDeadlineSecs: new anchor.BN(2), // short offset for DVP tests (prod: 7d)
      })
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const cfg = await program.account.config.fetch(configPda());
    expect(cfg.threshold).to.equal(2);
    expect(cfg.relayerCount).to.equal(3);
    expect(cfg.epoch.toNumber()).to.equal(1);
  });

  it("R6: rejects Harmony-style 2-of-5 threshold", async () => {
    // Use a fresh program state — config already exists; rotate instead
    const five = [ethAddr(10), ethAddr(11), ethAddr(12), ethAddr(13), ethAddr(14)];
    try {
      await program.methods
        .rotateRelayers({ threshold: 2, relayers: five })
        .accountsPartial({
          admin: admin.publicKey,
          config: configPda(),
        })
        .rpc();
      expect.fail("should have rejected threshold");
    } catch (e: any) {
      expect(String(e)).to.match(/ThresholdTooLow|custom program error/i);
    }
  });

  it("rotate_relayers bumps epoch with valid quorum params", async () => {
    const next = rotatedKeys.map(relayerAddress);
    await program.methods
      .rotateRelayers({ threshold: 2, relayers: next })
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
      })
      .rpc();
    activeKeys = rotatedKeys;
    await eth.rotateRelayers(rotatedKeys);
    const cfg = await program.account.config.fetch(configPda());
    expect(cfg.epoch.toNumber()).to.equal(2);
    expect(cfg.relayerCount).to.equal(3);
  });

  it("initialize_asset creates Token-2022 mint with PDA mint authority", async () => {
    const mint = Keypair.generate();
    const assetId = createHash("sha256").update("lot-1").digest();
    const [permanentDelegate] = PublicKey.findProgramAddressSync(
      [PERMANENT_DELEGATE_SEED, mint.publicKey.toBuffer()],
      program.programId
    );
    const [escrowAuthority] = PublicKey.findProgramAddressSync(
      [ESCROW_AUTHORITY_SEED, mint.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .initializeAsset(Array.from(assetId), 0)
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
        permanentDelegate,
        escrowAuthority,
        mint: mint.publicKey,
        asset: assetPda(assetId),
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([mint])
      .rpc();

    const asset = await program.account.asset.fetch(assetPda(assetId));
    expect(asset.mint.toBase58()).to.equal(mint.publicKey.toBase58());
    expect(asset.permanentDelegate.toBase58()).to.equal(permanentDelegate.toBase58());
    expect(asset.issued.toNumber()).to.equal(0);
  });

  it("I5: assert_transfer_path allows permanent delegate and rejects strangers (R4 mint check)", async () => {
    const mint = Keypair.generate();
    const assetId = createHash("sha256").update("lot-i5").digest();
    const [permanentDelegate] = PublicKey.findProgramAddressSync(
      [PERMANENT_DELEGATE_SEED, mint.publicKey.toBuffer()],
      program.programId
    );
    const [escrowAuthority] = PublicKey.findProgramAddressSync(
      [ESCROW_AUTHORITY_SEED, mint.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .initializeAsset(Array.from(assetId), 0)
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
        permanentDelegate,
        escrowAuthority,
        mint: mint.publicKey,
        asset: assetPda(assetId),
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([mint])
      .rpc();

    await program.methods
      .assertTransferPath()
      .accountsPartial({
        authority: permanentDelegate,
        mint: mint.publicKey,
        asset: assetPda(assetId),
        permanentDelegate,
        escrowAuthority,
      })
      .rpc();

    const stranger = Keypair.generate().publicKey;
    try {
      await program.methods
        .assertTransferPath()
        .accountsPartial({
          authority: stranger,
          mint: mint.publicKey,
          asset: assetPda(assetId),
          permanentDelegate,
          escrowAuthority,
        })
        .rpc();
      expect.fail("stranger should be rejected");
    } catch (e: any) {
      expect(String(e)).to.match(/UnauthorizedTransferPath|custom program error/i);
    }

    // R4: wrong mint for asset
    const otherMint = Keypair.generate();
    try {
      await program.methods
        .assertTransferPath()
        .accountsPartial({
          authority: permanentDelegate,
          mint: otherMint.publicKey,
          asset: assetPda(assetId),
          permanentDelegate,
          escrowAuthority,
        })
        .rpc();
      expect.fail("mint mismatch should fail");
    } catch (e: any) {
      expect(String(e)).to.match(/MintMismatch|Constraint|custom program error|AccountNotInitialized/i);
    }
  });

  it("R3: apply_issue rejects non-Instructions sysvar address", async () => {
    const mint = Keypair.generate();
    const assetId = createHash("sha256").update("lot-r3").digest();
    const [permanentDelegate] = PublicKey.findProgramAddressSync(
      [PERMANENT_DELEGATE_SEED, mint.publicKey.toBuffer()],
      program.programId
    );
    const [escrowAuthority] = PublicKey.findProgramAddressSync(
      [ESCROW_AUTHORITY_SEED, mint.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .initializeAsset(Array.from(assetId), 0)
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
        permanentDelegate,
        escrowAuthority,
        mint: mint.publicKey,
        asset: assetPda(assetId),
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([mint])
      .rpc();

    const dest = getAssociatedTokenAddressSync(mint.publicKey, admin.publicKey, false, TOKEN_2022_PROGRAM_ID);
    const createAta = createAssociatedTokenAccountInstruction(
      admin.publicKey,
      dest,
      admin.publicKey,
      mint.publicKey,
      TOKEN_2022_PROGRAM_ID,
      ASSOCIATED_TOKEN_PROGRAM_ID
    );
    await provider.sendAndConfirm(new Transaction().add(createAta));

    const fakeSysvar = Keypair.generate();
    const messageId = Buffer.alloc(32, 7);
    const packet = await inboundPacket(MsgType.ISSUE, encodeIssuePayload(assetId, 1n, admin.publicKey.toBytes()));
    const wire = encode(packet);

    try {
      await program.methods
        .applyIssue(Array.from(messageId), asAnchorBytes(wire))
        .accountsPartial({
          payer: admin.publicKey,
          config: configPda(),
          asset: assetPda(assetId),
          mint: mint.publicKey,
          permanentDelegate,
          destination: dest,
          processed: PublicKey.findProgramAddressSync(
            [Buffer.from("processed"), messageId],
            program.programId
          )[0],
          usedNonce: usedNoncePda(program.programId, packet.nonce),
          instructionsSysvar: fakeSysvar.publicKey, // R3: must be real sysvar
          tokenProgram: TOKEN_2022_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
      expect.fail("fake instructions sysvar must fail");
    } catch (e: any) {
      expect(String(e)).to.match(/InvalidInstructionsSysvar|ConstraintAddress|custom program error/i);
    }

    // Sanity: real sysvar address is the known constant
    expect(SYSVAR_INSTRUCTIONS_PUBKEY.toBase58()).to.equal(
      "Sysvar1nstructions1111111111111111111111111"
    );
  });

  it("COURT: apply_forced_transfer rejects non-Instructions sysvar (R3)", async () => {
    const mint = Keypair.generate();
    const assetId = createHash("sha256").update("lot-court-r3").digest();
    const [permanentDelegate] = PublicKey.findProgramAddressSync(
      [PERMANENT_DELEGATE_SEED, mint.publicKey.toBuffer()],
      program.programId
    );
    const [escrowAuthority] = PublicKey.findProgramAddressSync(
      [ESCROW_AUTHORITY_SEED, mint.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .initializeAsset(Array.from(assetId), 0)
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
        permanentDelegate,
        escrowAuthority,
        mint: mint.publicKey,
        asset: assetPda(assetId),
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([mint])
      .rpc();

    const source = await createAccount(
      provider.connection,
      admin,
      mint.publicKey,
      admin.publicKey,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );
    const fakeSysvar = Keypair.generate();
    const messageId = Buffer.alloc(32, 8);
    const packet = await inboundPacket(
      MsgType.FORCED_TRANSFER,
      encodeForcedPayload(assetId, admin.publicKey.toBytes(), new Uint8Array(32), 1n, Buffer.alloc(32, 1)),
    );
    const wire = encode(packet);

    try {
      await program.methods
        .applyForcedTransfer(Array.from(messageId), asAnchorBytes(wire))
        .accountsPartial({
          payer: admin.publicKey,
          config: configPda(),
          asset: assetPda(assetId),
          mint: mint.publicKey,
          permanentDelegate,
          sourceTitleAta: source,
          destinationTitleAta: source,
          processed: PublicKey.findProgramAddressSync(
            [Buffer.from("processed"), messageId],
            program.programId
          )[0],
          usedNonce: usedNoncePda(program.programId, packet.nonce),
          instructionsSysvar: fakeSysvar.publicKey,
          tokenProgram: TOKEN_2022_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
      expect.fail("fake instructions sysvar must fail");
    } catch (e: any) {
      expect(String(e)).to.match(/InvalidInstructionsSysvar|ConstraintAddress|custom program error/i);
    }
  });

  it("pings", async () => {
    const signature = await program.methods.ping().rpc();
    expect(signature).to.be.a("string").and.not.empty;
  });

  it("DVP: request_transfer escrow + P9 refund after hardDeadline + I4 terminal", async () => {
    const seller = Keypair.generate();
    const buyer = Keypair.generate();
    const stranger = Keypair.generate();
    for (const kp of [seller, buyer, stranger]) {
      const sig = await provider.connection.requestAirdrop(kp.publicKey, 2e9);
      await provider.connection.confirmTransaction(sig);
    }

    const mint = Keypair.generate();
    const assetId = createHash("sha256").update("lot-dvp").digest();
    const [permanentDelegate] = PublicKey.findProgramAddressSync(
      [PERMANENT_DELEGATE_SEED, mint.publicKey.toBuffer()],
      program.programId
    );
    const [escrowAuthority] = PublicKey.findProgramAddressSync(
      [ESCROW_AUTHORITY_SEED, mint.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .initializeAsset(Array.from(assetId), 0)
      .accountsPartial({
        admin: admin.publicKey,
        config: configPda(),
        permanentDelegate,
        escrowAuthority,
        mint: mint.publicKey,
        asset: assetPda(assetId),
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([mint])
      .rpc();

    const sellerTitleAta = await createAccount(
      provider.connection,
      admin,
      mint.publicKey,
      seller.publicKey,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );
    const issuePacket = await inboundPacket(MsgType.ISSUE, encodeIssuePayload(assetId, 100n, seller.publicKey.toBytes()));
    await applyIssueWire(encode(issuePacket), { assetId, mint: mint.publicKey, permanentDelegate }, sellerTitleAta);

    const paymentMint = await createMint(
      provider.connection,
      admin,
      admin.publicKey,
      null,
      6,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );
    const buyerPaymentAta = await createAccount(
      provider.connection,
      admin,
      paymentMint,
      buyer.publicKey,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );
    const sellerPaymentAta = await createAccount(
      provider.connection,
      admin,
      paymentMint,
      seller.publicKey,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );
    await mintTo(
      provider.connection,
      admin,
      paymentMint,
      buyerPaymentAta,
      admin,
      1_000_000n,
      [],
      undefined,
      TOKEN_2022_PROGRAM_ID
    );

    // I5 path: seller approves escrow authority to pull title units.
    await approve(
      provider.connection,
      admin,
      sellerTitleAta,
      escrowAuthority,
      seller,
      40,
      [],
      undefined,
      TOKEN_2022_PROGRAM_ID
    );

    const transferId = createHash("sha256").update("xfer-dvp-1").digest();
    const [escrowPda] = PublicKey.findProgramAddressSync(
      [ESCROW_SEED, transferId],
      program.programId
    );
    const escrowTitleAta = Keypair.generate();
    const escrowPaymentAta = Keypair.generate();
    const deadline = Math.floor(Date.now() / 1000) + 3;

    await program.methods
      .requestTransfer({
        transferId: Array.from(transferId),
        amount: new anchor.BN(40),
        paymentAmount: new anchor.BN(500_000),
        deadline: new anchor.BN(deadline),
        travelRuleHash: Array.from(Buffer.alloc(32, 9)),
      })
      .accountsPartial({
        payer: admin.publicKey,
        seller: seller.publicKey,
        buyer: buyer.publicKey,
        config: configPda(),
        asset: assetPda(assetId),
        titleMint: mint.publicKey,
        escrowAuthority,
        sellerTitleAta,
        escrowTitleAta: escrowTitleAta.publicKey,
        paymentMint,
        buyerPaymentAta,
        escrowPaymentAta: escrowPaymentAta.publicKey,
        escrow: escrowPda,
        titleTokenProgram: TOKEN_2022_PROGRAM_ID,
        paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .signers([seller, buyer, escrowTitleAta, escrowPaymentAta])
      .rpc();

    const escrow = await program.account.escrow.fetch(escrowPda);
    expect(escrow.status).to.equal(0); // Pending
    expect((await program.account.config.fetch(configPda())).outboundNonce.toNumber()).to.equal(1);
    expect(escrow.amount.toNumber()).to.equal(40);
    expect(escrow.hardDeadline.toNumber()).to.equal(deadline + 2);

    // D5: too early for unilateral refund
    try {
      await program.methods
        .refundAfterHardDeadline()
        .accountsPartial({
          caller: stranger.publicKey,
          escrow: escrowPda,
          titleMint: mint.publicKey,
          escrowAuthority,
          escrowTitleAta: escrowTitleAta.publicKey,
          sellerTitleAta,
          paymentMint,
          escrowPaymentAta: escrowPaymentAta.publicKey,
          buyerPaymentAta,
          titleTokenProgram: TOKEN_2022_PROGRAM_ID,
          paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
        })
        .signers([stranger])
        .rpc();
      expect.fail("refund before hardDeadline must fail");
    } catch (e: any) {
      expect(String(e)).to.match(/TooEarlyForRefund|custom program error/i);
    }

    // Wait past hardDeadline (config hard_deadline_secs = 2)
    await new Promise((r) => setTimeout(r, 5500));

    // P9: stranger can call; funds go to seller/buyer only
    const sellerTitleBefore = (await getAccount(provider.connection, sellerTitleAta, undefined, TOKEN_2022_PROGRAM_ID))
      .amount;
    const buyerPayBefore = (await getAccount(provider.connection, buyerPaymentAta, undefined, TOKEN_2022_PROGRAM_ID))
      .amount;
    const strangerPayAta = await createAccount(
      provider.connection,
      admin,
      paymentMint,
      stranger.publicKey,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );

    await program.methods
      .refundAfterHardDeadline()
      .accountsPartial({
        caller: stranger.publicKey,
        escrow: escrowPda,
        titleMint: mint.publicKey,
        escrowAuthority,
        escrowTitleAta: escrowTitleAta.publicKey,
        sellerTitleAta,
        paymentMint,
        escrowPaymentAta: escrowPaymentAta.publicKey,
        buyerPaymentAta,
        titleTokenProgram: TOKEN_2022_PROGRAM_ID,
        paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
      })
      .signers([stranger])
      .rpc();

    const escrowAfter = await program.account.escrow.fetch(escrowPda);
    expect(escrowAfter.status).to.equal(2); // Refunded

    const sellerTitleAfter = (await getAccount(provider.connection, sellerTitleAta, undefined, TOKEN_2022_PROGRAM_ID))
      .amount;
    const buyerPayAfter = (await getAccount(provider.connection, buyerPaymentAta, undefined, TOKEN_2022_PROGRAM_ID))
      .amount;
    expect(sellerTitleAfter - sellerTitleBefore).to.equal(40n);
    expect(buyerPayAfter - buyerPayBefore).to.equal(500_000n);
    const strangerBal = (await getAccount(provider.connection, strangerPayAta, undefined, TOKEN_2022_PROGRAM_ID))
      .amount;
    expect(strangerBal).to.equal(0n);

    // I4: second refund fails
    try {
      await program.methods
        .refundAfterHardDeadline()
        .accountsPartial({
          caller: stranger.publicKey,
          escrow: escrowPda,
          titleMint: mint.publicKey,
          escrowAuthority,
          escrowTitleAta: escrowTitleAta.publicKey,
          sellerTitleAta,
          paymentMint,
          escrowPaymentAta: escrowPaymentAta.publicKey,
          buyerPaymentAta,
          titleTokenProgram: TOKEN_2022_PROGRAM_ID,
          paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
        })
        .signers([stranger])
        .rpc();
      expect.fail("second refund must fail");
    } catch (e: any) {
      expect(String(e)).to.match(/EscrowNotPending|custom program error/i);
    }

    // unused ATA keeps typecheck quiet if tree-shaken
    expect(sellerPaymentAta).to.be.instanceOf(PublicKey);
  });

  describe("protocol v2 nonce", () => {
    const seller = Keypair.generate();
    const buyer = Keypair.generate();
    const courtDest = Keypair.generate();
    const lot = { assetId: labAssetId, mint: PublicKey.default, permanentDelegate: PublicKey.default };
    let escrowAuthority: PublicKey;
    let sellerTitle: PublicKey;
    let buyerTitle: PublicKey;
    let courtTitle: PublicKey;
    let paymentMint: PublicKey;
    let sellerPay: PublicKey;
    let buyerPay: PublicKey;
    let firstIssue: Uint8Array;

    const tokenAccount = (mint: PublicKey, owner: PublicKey) =>
      createAccount(provider.connection, admin, mint, owner, undefined, undefined, TOKEN_2022_PROGRAM_ID);
    const balance = async (ata: PublicKey) =>
      (await getAccount(provider.connection, ata, "processed", TOKEN_2022_PROGRAM_ID)).amount;

    async function usedNonceValue(nonce: bigint): Promise<bigint> {
      const info = await provider.connection.getAccountInfo(usedNoncePda(program.programId, nonce), "processed");
      expect(info?.owner.toBase58()).to.equal(program.programId.toBase58());
      return info!.data.readBigUInt64LE(9);
    }

    function assertTwins(a: Uint8Array, b: Uint8Array) {
      const pa = decode(a);
      const pb = decode(b);
      expect(Buffer.from(pa.payload).equals(Buffer.from(pb.payload))).to.equal(true);
      expect(pb.nonce).to.equal(pa.nonce + 1n);
      expect(Buffer.from(messageIdOfWire(a)).equals(Buffer.from(messageIdOfWire(b)))).to.equal(false);
    }

    async function requestTransfer(label: string, amount: number) {
      await approve(provider.connection, admin, sellerTitle, escrowAuthority, seller, amount, [], undefined, TOKEN_2022_PROGRAM_ID);
      const transferId = createHash("sha256").update(label).digest();
      const [escrow] = PublicKey.findProgramAddressSync([ESCROW_SEED, transferId], program.programId);
      const escrowTitle = Keypair.generate();
      const escrowPay = Keypair.generate();
      const sig = await program.methods
        .requestTransfer({
          transferId: Array.from(transferId),
          amount: new anchor.BN(amount),
          paymentAmount: new anchor.BN(1_000),
          deadline: new anchor.BN(Math.floor(Date.now() / 1000) + 3600),
          travelRuleHash: Array.from(Buffer.alloc(32, 7)),
        })
        .accountsPartial({
          payer: admin.publicKey,
          seller: seller.publicKey,
          buyer: buyer.publicKey,
          config: configPda(),
          asset: assetPda(lot.assetId),
          titleMint: lot.mint,
          escrowAuthority,
          sellerTitleAta: sellerTitle,
          escrowTitleAta: escrowTitle.publicKey,
          paymentMint,
          buyerPaymentAta: buyerPay,
          escrowPaymentAta: escrowPay.publicKey,
          escrow,
          titleTokenProgram: TOKEN_2022_PROGRAM_ID,
          paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .signers([seller, buyer, escrowTitle, escrowPay])
        .rpc();
      let tx = null;
      for (let i = 0; i < 50 && !tx; i++) {
        tx = await provider.connection.getTransaction(sig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
        if (!tx) await new Promise((r) => setTimeout(r, 200));
      }
      const parser = new anchor.EventParser(program.programId, program.coder);
      const events = [...parser.parseLogs(tx!.meta!.logMessages!)];
      const ev = events.find((e) => e.name === "transferRequested");
      expect(ev, "TransferRequested event").to.not.equal(undefined);
      return {
        transferId,
        escrow,
        escrowTitle: escrowTitle.publicKey,
        escrowPay: escrowPay.publicKey,
        event: fromAnchorTransferRequested(ev!.data),
      };
    }

    async function applyDecisionWire(wire: Uint8Array, x: Awaited<ReturnType<typeof requestTransfer>>) {
      const mid = messageIdOfWire(wire);
      const ix = await program.methods
        .applyDecision(Array.from(mid), asAnchorBytes(wire))
        .accountsPartial({
          payer: admin.publicKey,
          config: configPda(),
          escrow: x.escrow,
          titleMint: lot.mint,
          escrowAuthority,
          escrowTitleAta: x.escrowTitle,
          sellerTitleAta: sellerTitle,
          buyerTitleAta: buyerTitle,
          paymentMint,
          escrowPaymentAta: x.escrowPay,
          sellerPaymentAta: sellerPay,
          buyerPaymentAta: buyerPay,
          processed: processedPda(program.programId, mid),
          usedNonce: usedNoncePda(program.programId, nonceOf(wire)),
          instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY,
          titleTokenProgram: TOKEN_2022_PROGRAM_ID,
          paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .instruction();
      return sendWithQuorum(ix, decode(wire));
    }

    async function applyP7Wire(wire: Uint8Array, x: Awaited<ReturnType<typeof requestTransfer>>) {
      const mid = messageIdOfWire(wire);
      const ix = await program.methods
        .applyForcedP7(Array.from(mid), asAnchorBytes(wire))
        .accountsPartial({
          payer: admin.publicKey,
          config: configPda(),
          asset: assetPda(lot.assetId),
          escrow: x.escrow,
          titleMint: lot.mint,
          escrowAuthority,
          escrowTitleAta: x.escrowTitle,
          destinationTitleAta: courtTitle,
          paymentMint,
          escrowPaymentAta: x.escrowPay,
          buyerPaymentAta: buyerPay,
          processed: processedPda(program.programId, mid),
          usedNonce: usedNoncePda(program.programId, nonceOf(wire)),
          instructionsSysvar: SYSVAR_INSTRUCTIONS_PUBKEY,
          titleTokenProgram: TOKEN_2022_PROGRAM_ID,
          paymentTokenProgram: TOKEN_2022_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .instruction();
      return sendWithQuorum(ix, decode(wire));
    }

    before(async () => {
      for (const kp of [seller, buyer]) {
        const sig = await provider.connection.requestAirdrop(kp.publicKey, 1e9);
        await provider.connection.confirmTransaction(sig);
      }
      const mint = Keypair.generate();
      lot.mint = mint.publicKey;
      [lot.permanentDelegate] = PublicKey.findProgramAddressSync([PERMANENT_DELEGATE_SEED, lot.mint.toBuffer()], program.programId);
      [escrowAuthority] = PublicKey.findProgramAddressSync([ESCROW_AUTHORITY_SEED, lot.mint.toBuffer()], program.programId);
      await program.methods
        .initializeAsset(Array.from(lot.assetId), 0)
        .accountsPartial({
          admin: admin.publicKey,
          config: configPda(),
          permanentDelegate: lot.permanentDelegate,
          escrowAuthority,
          mint: lot.mint,
          asset: assetPda(lot.assetId),
          tokenProgram: TOKEN_2022_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .signers([mint])
        .rpc();
      sellerTitle = await tokenAccount(lot.mint, seller.publicKey);
      buyerTitle = await tokenAccount(lot.mint, buyer.publicKey);
      courtTitle = await tokenAccount(lot.mint, courtDest.publicKey);
      paymentMint = await createMint(provider.connection, admin, admin.publicKey, null, 6, undefined, undefined, TOKEN_2022_PROGRAM_ID);
      sellerPay = await tokenAccount(paymentMint, seller.publicKey);
      buyerPay = await tokenAccount(paymentMint, buyer.publicKey);
      await mintTo(provider.connection, admin, paymentMint, buyerPay, admin, 1_000_000n, [], undefined, TOKEN_2022_PROGRAM_ID);
      for (const kp of [seller, buyer, courtDest]) await eth.verifyHolder(kp.publicKey.toBytes());
    });

    it("the program has no mint_to_holder instruction", () => {
      const names = program.idl.instructions.map((i) => i.name as string);
      expect(names).to.include("applyIssue");
      expect(names).to.not.include("mintToHolder");
    });

    it("two identical issues get distinct messageIds and both apply", async () => {
      firstIssue = await eth.issue(1000n, seller.publicKey.toBytes());
      const second = await eth.issue(1000n, seller.publicKey.toBytes());
      expect(decode(firstIssue).nonce).to.equal(1n);
      assertTwins(firstIssue, second);
      await applyIssueWire(firstIssue, lot, sellerTitle);
      await applyIssueWire(second, lot, sellerTitle);
      expect(await balance(sellerTitle)).to.equal(2000n);
      expect(await usedNonceValue(2n)).to.equal(2n);
    });

    it("replaying the same packet on Solana fails", async () => {
      await expectReject(applyIssueWire(firstIssue, lot, sellerTitle), /already in use|custom program error: 0x0/);
    });

    it("a different packet with a used nonce is rejected", async () => {
      const reused = await inboundPacket(MsgType.ISSUE, encodeIssuePayload(lot.assetId, 5n, seller.publicKey.toBytes()), 1n);
      await expectReject(applyIssueWire(encode(reused), lot, sellerTitle), /NonceAlreadyUsed/);
      const forced = await inboundPacket(
        MsgType.FORCED_TRANSFER,
        encodeForcedPayload(lot.assetId, seller.publicKey.toBytes(), courtDest.publicKey.toBytes(), 1n, Buffer.alloc(32, 1)),
        2n,
      );
      await expectReject(applyForcedWire(encode(forced), lot, sellerTitle, courtTitle), /NonceAlreadyUsed/);
    });

    it("rejects a substituted used_nonce account", async () => {
      const packet = await inboundPacket(MsgType.ISSUE, encodeIssuePayload(lot.assetId, 5n, seller.publicKey.toBytes()));
      await expectReject(
        applyIssueWire(encode(packet), lot, sellerTitle, { usedNonce: usedNoncePda(program.programId, packet.nonce + 1n) }),
        /InvalidPacket/,
      );
    });

    it("rejects nonce 0 and version 1", async () => {
      const payload = encodeIssuePayload(lot.assetId, 5n, seller.publicKey.toBytes());
      const zero = await inboundPacket(MsgType.ISSUE, payload, 0n);
      await expectReject(applyIssueWire(encode(zero), lot, sellerTitle), /ZeroNonce/);
      const packet = await inboundPacket(MsgType.ISSUE, payload);
      const v1 = encode(packet);
      v1[0] = 1;
      await expectReject(applyIssueWire(v1, lot, sellerTitle, { packet }), /InvalidPacket/);
    });

    it("identical forcedTransfer and redeemInKind calls both apply", async () => {
      const res = Buffer.alloc(32, 3);
      const f1 = await eth.forcedTransfer(seller.publicKey.toBytes(), courtDest.publicKey.toBytes(), 10n, res);
      const f2 = await eth.forcedTransfer(seller.publicKey.toBytes(), courtDest.publicKey.toBytes(), 10n, res);
      assertTwins(f1, f2);
      await applyForcedWire(f1, lot, sellerTitle, courtTitle);
      await applyForcedWire(f2, lot, sellerTitle, courtTitle);
      expect(await balance(courtTitle)).to.equal(20n);

      const r1 = await eth.redeemInKind(courtDest.publicKey.toBytes(), 5n, res);
      const r2 = await eth.redeemInKind(courtDest.publicKey.toBytes(), 5n, res);
      assertTwins(r1, r2);
      await applyForcedWire(r1, lot, courtTitle, courtTitle);
      await applyForcedWire(r2, lot, courtTitle, courtTitle);
      expect(await balance(courtTitle)).to.equal(10n);
    });

    it("full DvP cycle: request_transfer → submitInbound → decide → apply_decision", async () => {
      const x = await requestTransfer("v2-dvp", 100);
      const cfg = await program.account.config.fetch(configPda());
      expect(x.event.nonce).to.equal(BigInt(cfg.outboundNonce.toString()));
      const request = transferRequestFromEvent(x.event, {
        srcChain: 100001n,
        dstChain: 31337n,
        emitter: program.programId.toBytes(),
        epoch: BigInt(cfg.epoch.toString()),
      });
      const wire = encode(request);
      const sigs = ethQuorum(request, activeKeys.slice(0, 2));
      await eth.submitInbound(wire, sigs);
      expect(await eth.endpoint.getFunction("inboundNonceUsed")(x.event.nonce)).to.equal(true);
      await expectReject(eth.submitInbound(wire, sigs), /MessageAlreadyProcessed/);

      const decision = await eth.decide(x.transferId);
      const d = decode(decision);
      expect(d.msgType).to.equal(MsgType.TRANSFER_DECISION);
      expect(d.payload[32]).to.equal(0);

      const reused = await inboundPacket(MsgType.TRANSFER_DECISION, encodeDecisionPayload(x.transferId, 0, 0, 100n), 1n);
      await expectReject(applyDecisionWire(encode(reused), x), /NonceAlreadyUsed/);

      await applyDecisionWire(decision, x);
      expect((await program.account.escrow.fetch(x.escrow)).status).to.equal(1);
      expect(await balance(buyerTitle)).to.equal(100n);
      expect(await balance(sellerPay)).to.equal(1000n);
      expect(await eth.titles.getFunction("balanceOf")(lot.assetId, buyer.publicKey.toBytes())).to.equal(100n);
      await expectReject(applyDecisionWire(decision, x), /already in use|custom program error: 0x0/);
    });

    it("apply_forced_p7 consumes the nonce and rejects reuse", async () => {
      const x = await requestTransfer("v2-p7", 20);
      const payload = encodeForcedPayload(
        lot.assetId,
        seller.publicKey.toBytes(),
        courtDest.publicKey.toBytes(),
        20n,
        Buffer.alloc(32, 4),
      );
      const reused = await inboundPacket(MsgType.FORCED_TRANSFER, payload, 1n);
      await expectReject(applyP7Wire(encode(reused), x), /NonceAlreadyUsed/);
      const ok = await inboundPacket(MsgType.FORCED_TRANSFER, payload);
      await applyP7Wire(encode(ok), x);
      expect((await program.account.escrow.fetch(x.escrow)).status).to.equal(3);
      expect(await usedNonceValue(ok.nonce)).to.equal(ok.nonce);
    });

    it("outbound nonces keep growing after relayer rotation", async () => {
      const before = (await program.account.config.fetch(configPda())).outboundNonce.toNumber();
      const ethBefore = await eth.endpoint.getFunction("outboundNonce")();
      const next = [7, 8, 9].map(relayerKey);
      await program.methods
        .rotateRelayers({ threshold: 2, relayers: next.map(relayerAddress) })
        .accountsPartial({ admin: admin.publicKey, config: configPda() })
        .rpc();
      await eth.rotateRelayers(next);
      activeKeys = next;
      expect((await program.account.config.fetch(configPda())).outboundNonce.toNumber()).to.equal(before);
      const x = await requestTransfer("v2-after-rotation", 10);
      expect(x.event.nonce).to.equal(BigInt(before + 1));
      const wire = await eth.issue(1n, seller.publicKey.toBytes());
      expect(decode(wire).nonce).to.equal(ethBefore + 1n);
      await applyIssueWire(wire, lot, sellerTitle);
    });
  });
});

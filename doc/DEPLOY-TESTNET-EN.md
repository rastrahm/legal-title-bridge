# DEPLOY-TESTNET — Sepolia + Solana Devnet

> 🌐 **English** · [Español](./DEPLOY-TESTNET-ES.md)

**Date:** 2026-12-28 (protocol v2)  
**Phase:** TESTNET (authorized)  
**Warning:** lab on test networks. No real funds or legal assets.

---

## Status

| Item | Status |
|------|--------|
| Solana Devnet deploy + `initialize_config` + `initialize_asset` | ✅ program `CUh3m9nz…HRKS` |
| Sepolia deploy (Identity/Attestation/Title/Bridge) | ✅ |
| Title ↔ Bridge wiring, 2-of-3 quorum, epoch 1 | ✅ |
| One-year identity for seller and buyer | ✅ |
| Existence + registry certification (2 certifiers) | ✅ |
| Two identical issuances of 1000, distinct messageIds | ✅ |
| Two `apply_issue` calls | ✅ 2000 / 2000, no manual adjustment |
| Full DvP (escrow, delivery, decision, settlement) | ✅ |
| Replay rejected | ✅ `status=0x0` |
| Invalid signature rejected | ✅ `status=0x0` |
| P3 `assert_transfer_path` | ✅ `UnauthorizedTransferPath` |
| I2 | ✅ 2000 / 2000 |

Canonical: `shared/src/addresses.ts` · `shared/deployments/sepolia-devnet.json`.

---

## v2 timeline (UTC)

Seller holder: `BQuihfSXji9KprTPNq41yMsuM2MeZiTMzMoJMhip2otR`  
Buyer holder: `H6rGkkR2iRhDKnso4nMRwXHhLHa2gxQ1KQNF6RVkXAzn`  
Identity and certification expiry: 2027-12-28.

| Date (UTC) | Event | Transaction |
|-----|------|-------------|
| 2026-12-28 16:02:48 | Seller identity | [`0x9bb14cf3…b5f1`](https://sepolia.etherscan.io/tx/0x9bb14cf358a7eb618597346deb9d7eaecded42bb0aa53bc5c43943cda0ffb5f1) |
| 2026-12-28 16:03:00 | Buyer identity | [`0x60d45e7c…3cd4`](https://sepolia.etherscan.io/tx/0x60d45e7c31959c06c3fd7ff367f030720453ab2d5a7e7b8ff03988709e593cd4) |
| 2026-12-28 16:03:24 | Existence certification (2nd certifier) | [`0x11b8cb46…79b2`](https://sepolia.etherscan.io/tx/0x11b8cb462b8d65c20a17b621578e2890806d462234653e0b5d5128a3bc7e79b2) |
| 2026-12-28 16:03:48 | Registry certification (2nd certifier) | [`0x487ab0b3…05b8`](https://sepolia.etherscan.io/tx/0x487ab0b3bbbaaff8758b1e9d5b0357b2a9dd8f854c22a38a5fb5b32dd82105b8) |
| 2026-12-28 16:04:00 | `createAsset` | [`0xda1ed923…b953`](https://sepolia.etherscan.io/tx/0xda1ed923fe23d3afc78754cbb849d214c436eae8aca4b458cd41c3dae392b953) |
| 2026-12-28 16:04:12 | First `issue` of 1000 · messageId `0x9944f502…af76` · nonce 1 | [`0xde92cc73…e708`](https://sepolia.etherscan.io/tx/0xde92cc73a192b19f8f170efe25207c73ab644f7938509f3fed98fb46b80ce708) |
| 2026-12-28 16:04:24 | Second identical `issue` · messageId `0xb3d465a6…379c` · nonce 2 | [`0x8b763338…2571`](https://sepolia.etherscan.io/tx/0x8b763338480cc187f101a04cd0a9fc591b92a27f16e6317eaa134a61ee1c2571) |
| 2026-12-28 16:04:37 | `apply_issue` for the first issuance | [`2xXAxhjC…nU7u`](https://explorer.solana.com/tx/2xXAxhjCkLcd91w5V3BJXpKfWaJxv1zR2HALzqvVxBeUZnUpE8DARKZzz5pAgpeuY13hnpG2AuKcR5BiYoHjnU7u?cluster=devnet) |
| 2026-12-28 16:04:38 | `apply_issue` for the second issuance | [`HAd37Lcx…qDT`](https://explorer.solana.com/tx/HAd37LcxxXCjynuVjh1J15ruB8PaocpqLTmsbxtRfTJ6CrismwwsJ38MecBDLm2tkgqQhEex2qszX2JGMuASqDT?cluster=devnet) |
| 2026-12-28 16:04:43 | DvP `request_transfer` 5 title + 5 Lab USD · transferId `0x595dd35c…c6b1` | [`KzqMtjHm…cKk`](https://explorer.solana.com/tx/KzqMtjHmZ9ZeESEvinNyyvHKLXh8QshWaCKzE7egYTQ49u4PoRSko8THQisAGUkVYNFAzadT2FV4piGbGD1xcKk?cluster=devnet) |
| 2026-12-28 16:04:48 | Invalid signature, rejected | [`0x246870c4…abf2`](https://sepolia.etherscan.io/tx/0x246870c4858b17711d1001aaec23eff923ae7f84bec708b1b648cf2f04e0abf2) |
| 2026-12-28 16:05:00 | `submitInbound` of the TRANSFER_REQUEST, accepted | [`0x6cc8de7f…1cac`](https://sepolia.etherscan.io/tx/0x6cc8de7fe2a1389ac57b6de32fd0c0bf205890650f406af6b7c29a634bdf1cac) |
| 2026-12-28 16:05:12 | Replay of the same message, rejected | [`0x7cf6e228…38a6`](https://sepolia.etherscan.io/tx/0x7cf6e22810ed81dbebff7748654fe98f8851e1455c5861efefb6afbc3f5a38a6) |
| 2026-12-28 16:05:24 | `decide` approved | [`0xbf6f4a89…826f`](https://sepolia.etherscan.io/tx/0xbf6f4a89b8e0729c5ad8ac20c8608b55f570a571b6f683de928eee4eb93c826f) |
| 2026-12-28 16:05:28 | `apply_decision` | [`5oSZsDJ5…Rctx`](https://explorer.solana.com/tx/5oSZsDJ5b3FTpJDh4fqn3B7S49d8LnpYEw4Ti9Zcen1cniNL5obxnnjgxp4oHGTST8CkZkeE5ZofJktG2BoWRctx?cluster=devnet) |

Closing balances: Ethereum and Solana 1995 seller / 5 buyer. Circulating supply = mint supply = 2000.

P3: `assert_transfer_path` with a foreign authority reverted `UnauthorizedTransferPath`. The v2 mint has no TransferHook extension, so a direct holder `TransferChecked` succeeded ([`y1kWkJ14…YpeXg`](https://explorer.solana.com/tx/y1kWkJ14qJsY3skzqgkh2WUkj2Gi2ennx71EeTuYW7a8NvnTZ18csRAKhvdiQgNrHWMRLNVsCdCsSm1uurYpeXg?cluster=devnet), 2026-12-28 16:05:51 UTC). That unit was returned in [`vgmLRBTn…TaLn2`](https://explorer.solana.com/tx/vgmLRBTnacGLT2BGv5RHfvs5ktgbPhWwB7xNVqtQYcmnCzsqwEvSVKvoopKqTFeH9XV2xjnEXfTPhDrwpiTaLn2?cluster=devnet) at 16:06:26 UTC. The previous mint also lacked that extension; the historical P3 check was the same assertion instruction.

---

## Sepolia

| Contract | Address |
|----------|---------|
| IdentityRegistry | `0xd21d6fee415Cc4BECE233e339B33AFd6B67cF8d5` |
| AttestationRegistry | `0xc3C7C2D78c02c203AfdBbaA234fa4078a776cDb7` |
| TitleRegistry | `0xF3631372e44c95118010635633Da711b0f823cB8` |
| BridgeEndpoint | `0x9788b6c1c6A679717E91528b211066485c688201` |

| Deploy | Transaction |
|--------|-------------|
| IdentityRegistry | [`0x078114d9…fd5d`](https://sepolia.etherscan.io/tx/0x078114d9f15c95345e3a0d9b0080bcb822bc6d704e57a964c30b092b999afd5d) |
| AttestationRegistry | [`0xd5a205f7…0e3d`](https://sepolia.etherscan.io/tx/0xd5a205f762cf48bf692535c655f0b16c992ff49745fe8313dffccdd0672d0e3d) |
| TitleRegistry | [`0xf556d3e7…1502`](https://sepolia.etherscan.io/tx/0xf556d3e74bbeba5ddbcc70f9a9eef1d2598d2abb7882dfa8c8840298bf751502) |
| BridgeEndpoint | [`0xe01b3880…4d93`](https://sepolia.etherscan.io/tx/0xe01b38801a9219c86808a685b77fcc6f07b8b664c481495bb326a44fb3dc4d93) |
| `setTitleRegistry` | [`0x8f2b5c98…74b6`](https://sepolia.etherscan.io/tx/0x8f2b5c98bff9114bf8607f0e1cd1c3ae91ecdb16816c182ce30dd0fe6ae174b6) |
| `setBridgeEndpoint` | [`0xea4a7e60…8ff9`](https://sepolia.etherscan.io/tx/0xea4a7e6011436449f2971bd62e1346a8c619cb0633ce184d015fc55f82958ff9) |

**Glamsterdam note (Sepolia):** first ETH to a new address needs ≥204,600 gas. Contract CREATE: ~8–20M gas.

---

## Solana Devnet

| Field | Value |
|-------|-------|
| Program id | `CUh3m9nzdH9aEfXg9pJLhtSFZf4yHVsbyHTQNPMHRKS` |
| Deploy | `371gqyiMPAE7dWwJq2u4qNrseNr5LPmkaiBSiEuxzv8d6zZEbevbBXRpyXtmyurKB5m2C1EGoUqnftvziYqzzUC4` |
| Config PDA | `7pVEakWWhegtkVgnodgq7fpW2n16qcm4K4dHxKrYy6vz` |
| `initialize_config` | `5VcHyoLYR7Cd2zTbDEAhi6qs5NSSQoMAwkY1zavtZKGZEobXKzpZYoSKR7zeKR226muMsCPCtRBjb26cKt6wyzv7` |
| `initialize_asset` | `MQKdEEng83WHn5fUrKu52weuyiLuVec6RBDmSSBbeNvFVncBnAgJRXM7wqinsRwhTWVuTYSkGHkHkbNJch3NS95` |
| Mint | `J3xdv4fhUvfXasBdnWHTZCGLTgk3RBKNPMQxYkktruFz` |
| Lab USD | `QfLrv6dAFAwc3sfjMiuB4x5W7yPtFrwk7GgJsCEUX2i` |

Explorer: https://explorer.solana.com/address/CUh3m9nzdH9aEfXg9pJLhtSFZf4yHVsbyHTQNPMHRKS?cluster=devnet

Devnet requires sBPF v3 to deploy. The previous program `2DvHn2Hxj3HFsbn2iDuBGL4TQAzTomcVCsDTPoZ2h1JL` was closed and 3.103499 SOL was recovered.

---

## Relayers

| # | Address | Status |
|---|---------|--------|
| 1 | `0x56fc8EA3e005E32A9D0C73ec88c00fa925e085d0` | `http://127.0.0.1:3101/status` |
| 2 | `0xDaE72d0210A219da9628DDc952ae11Db2c9a2A06` | `http://127.0.0.1:3102/status` |
| 3 | `0x826F5Bb866862fCf2B53823Ee2652CfDb2c8D1af` | `http://127.0.0.1:3103/status` |

POST → 405 (GET only). The v2 cycle was signed by r1 and r2; relayers were not rotated. Quorum 2-of-3, epoch 1.

---

## Background: 2026-11-21 deployment

The previous deployment is history. It is not the live state.

| Contract / account | Previous address |
|--------------------|------------------|
| IdentityRegistry | `0x2525Db5706d4547B93cF2b608c9809bE2a887EE9` |
| AttestationRegistry | `0x29Ac990fBc054afab565c0270Ae324e48D70603a` |
| TitleRegistry | `0x27fE06348f6937f0f980790EC6963633f2D22F2a` |
| BridgeEndpoint | `0x577f3B58DF21357ED4F8AF6631d2017FAeE38389` |
| Solana program | `2DvHn2Hxj3HFsbn2iDuBGL4TQAzTomcVCsDTPoZ2h1JL` (closed) |
| Mint | `6HDbgKmdmoBhLjfVNciZiV4tVYDqyTL3LK9Ei6qtQZMU` |

In that cycle, later issuances reused messageId `0xad678faa…`. Ethereum reached 5000 and Solana stayed at 1000 until the `mint_to_holder` adjustment on 2026-12-24 ([`dNPsfrEr…P1hE`](https://explorer.solana.com/tx/dNPsfrEr8f4JBMxfBxz7unMXrJpBs4zs78NGjZogq6SzYwv4whh7YXUTYSJH1cUGY3j8CJm7AdqhU2Qo8HmP1hE?cluster=devnet)). The lab holder was `0xbbb…bbb`. Relayer rotation took that BridgeEndpoint to epoch 2.

VM publication and the merge to main remain pending confirmation.

# DEPLOY-TESTNET — Sepolia + Solana Devnet

> 🌐 [English](./DEPLOY-TESTNET-EN.md) · **Español**

**Fecha:** 2026-12-28 (protocolo v2)  
**Fase:** TESTNET (autorizada)  
**Advertencia:** laboratorio en redes de prueba. Sin fondos reales ni activos legales.

---

## Estado

| Ítem | Estado |
|------|--------|
| Deploy Solana Devnet + `initialize_config` + `initialize_asset` | ✅ programa `CUh3m9nz…HRKS` |
| Deploy Sepolia (Identity/Attestation/Title/Bridge) | ✅ |
| Cableado Title ↔ Bridge, quórum 2-de-3, epoch 1 | ✅ |
| Identidad de un año del vendedor y del comprador | ✅ |
| Certificación existencia + estado registral (2 certificadores) | ✅ |
| Dos emisiones idénticas de 1000, messageId distintos | ✅ |
| Dos `apply_issue` | ✅ 2000 / 2000, sin ajuste manual |
| DvP completo (escrow, entrega, decisión, liquidación) | ✅ |
| Replay rechazado | ✅ `status=0x0` |
| Firma inválida rechazada | ✅ `status=0x0` |
| P3 `assert_transfer_path` | ✅ `UnauthorizedTransferPath` |
| I2 | ✅ 2000 / 2000 |

Canónico: `shared/src/addresses.ts` · `shared/deployments/sepolia-devnet.json`.

---

## Cronología v2 (UTC)

Titular vendedor: `BQuihfSXji9KprTPNq41yMsuM2MeZiTMzMoJMhip2otR`  
Titular comprador: `H6rGkkR2iRhDKnso4nMRwXHhLHa2gxQ1KQNF6RVkXAzn`  
Vigencia de identidad y certificaciones: hasta 2027-12-28.

| Fecha (UTC) | Hecho | Transacción |
|-----|------|-------------|
| 2026-12-28 16:02:48 | Identidad del vendedor | [`0x9bb14cf3…b5f1`](https://sepolia.etherscan.io/tx/0x9bb14cf358a7eb618597346deb9d7eaecded42bb0aa53bc5c43943cda0ffb5f1) |
| 2026-12-28 16:03:00 | Identidad del comprador | [`0x60d45e7c…3cd4`](https://sepolia.etherscan.io/tx/0x60d45e7c31959c06c3fd7ff367f030720453ab2d5a7e7b8ff03988709e593cd4) |
| 2026-12-28 16:03:24 | Certificación de existencia (2.º certificador) | [`0x11b8cb46…79b2`](https://sepolia.etherscan.io/tx/0x11b8cb462b8d65c20a17b621578e2890806d462234653e0b5d5128a3bc7e79b2) |
| 2026-12-28 16:03:48 | Certificación registral (2.º certificador) | [`0x487ab0b3…05b8`](https://sepolia.etherscan.io/tx/0x487ab0b3bbbaaff8758b1e9d5b0357b2a9dd8f854c22a38a5fb5b32dd82105b8) |
| 2026-12-28 16:04:00 | `createAsset` | [`0xda1ed923…b953`](https://sepolia.etherscan.io/tx/0xda1ed923fe23d3afc78754cbb849d214c436eae8aca4b458cd41c3dae392b953) |
| 2026-12-28 16:04:12 | Primera `issue` de 1000 · messageId `0x9944f502…af76` · nonce 1 | [`0xde92cc73…e708`](https://sepolia.etherscan.io/tx/0xde92cc73a192b19f8f170efe25207c73ab644f7938509f3fed98fb46b80ce708) |
| 2026-12-28 16:04:24 | Segunda `issue` idéntica · messageId `0xb3d465a6…379c` · nonce 2 | [`0x8b763338…2571`](https://sepolia.etherscan.io/tx/0x8b763338480cc187f101a04cd0a9fc591b92a27f16e6317eaa134a61ee1c2571) |
| 2026-12-28 16:04:37 | `apply_issue` de la primera emisión | [`2xXAxhjC…nU7u`](https://explorer.solana.com/tx/2xXAxhjCkLcd91w5V3BJXpKfWaJxv1zR2HALzqvVxBeUZnUpE8DARKZzz5pAgpeuY13hnpG2AuKcR5BiYoHjnU7u?cluster=devnet) |
| 2026-12-28 16:04:38 | `apply_issue` de la segunda emisión | [`HAd37Lcx…qDT`](https://explorer.solana.com/tx/HAd37LcxxXCjynuVjh1J15ruB8PaocpqLTmsbxtRfTJ6CrismwwsJ38MecBDLm2tkgqQhEex2qszX2JGMuASqDT?cluster=devnet) |
| 2026-12-28 16:04:43 | DvP `request_transfer` 5 título + 5 Lab USD · transferId `0x595dd35c…c6b1` | [`KzqMtjHm…cKk`](https://explorer.solana.com/tx/KzqMtjHmZ9ZeESEvinNyyvHKLXh8QshWaCKzE7egYTQ49u4PoRSko8THQisAGUkVYNFAzadT2FV4piGbGD1xcKk?cluster=devnet) |
| 2026-12-28 16:04:48 | Firma inválida, rechazada | [`0x246870c4…abf2`](https://sepolia.etherscan.io/tx/0x246870c4858b17711d1001aaec23eff923ae7f84bec708b1b648cf2f04e0abf2) |
| 2026-12-28 16:05:00 | `submitInbound` del TRANSFER_REQUEST, aceptado | [`0x6cc8de7f…1cac`](https://sepolia.etherscan.io/tx/0x6cc8de7fe2a1389ac57b6de32fd0c0bf205890650f406af6b7c29a634bdf1cac) |
| 2026-12-28 16:05:12 | Replay del mismo mensaje, rechazado | [`0x7cf6e228…38a6`](https://sepolia.etherscan.io/tx/0x7cf6e22810ed81dbebff7748654fe98f8851e1455c5861efefb6afbc3f5a38a6) |
| 2026-12-28 16:05:24 | `decide` aprobado | [`0xbf6f4a89…826f`](https://sepolia.etherscan.io/tx/0xbf6f4a89b8e0729c5ad8ac20c8608b55f570a571b6f683de928eee4eb93c826f) |
| 2026-12-28 16:05:28 | `apply_decision` | [`5oSZsDJ5…Rctx`](https://explorer.solana.com/tx/5oSZsDJ5b3FTpJDh4fqn3B7S49d8LnpYEw4Ti9Zcen1cniNL5obxnnjgxp4oHGTST8CkZkeE5ZofJktG2BoWRctx?cluster=devnet) |

Saldos al cierre: Ethereum y Solana 1995 vendedor / 5 comprador. Circulante = supply del mint = 2000.

P3: `assert_transfer_path` con una autoridad ajena revirtió `UnauthorizedTransferPath`. El mint v2 no tiene la extensión TransferHook, así que un `TransferChecked` directo del titular sí se ejecutó ([`y1kWkJ14…YpeXg`](https://explorer.solana.com/tx/y1kWkJ14qJsY3skzqgkh2WUkj2Gi2ennx71EeTuYW7a8NvnTZ18csRAKhvdiQgNrHWMRLNVsCdCsSm1uurYpeXg?cluster=devnet), 2026-12-28 16:05:51 UTC). Esa unidad se devolvió en [`vgmLRBTn…TaLn2`](https://explorer.solana.com/tx/vgmLRBTnacGLT2BGv5RHfvs5ktgbPhWwB7xNVqtQYcmnCzsqwEvSVKvoopKqTFeH9XV2xjnEXfTPhDrwpiTaLn2?cluster=devnet) a las 16:06:26 UTC. El mint anterior tampoco llevaba esa extensión; el P3 histórico era la misma instrucción de aserción.

---

## Sepolia

| Contrato | Dirección |
|----------|-----------|
| IdentityRegistry | `0xd21d6fee415Cc4BECE233e339B33AFd6B67cF8d5` |
| AttestationRegistry | `0xc3C7C2D78c02c203AfdBbaA234fa4078a776cDb7` |
| TitleRegistry | `0xF3631372e44c95118010635633Da711b0f823cB8` |
| BridgeEndpoint | `0x9788b6c1c6A679717E91528b211066485c688201` |

| Despliegue | Transacción |
|------------|-------------|
| IdentityRegistry | [`0x078114d9…fd5d`](https://sepolia.etherscan.io/tx/0x078114d9f15c95345e3a0d9b0080bcb822bc6d704e57a964c30b092b999afd5d) |
| AttestationRegistry | [`0xd5a205f7…0e3d`](https://sepolia.etherscan.io/tx/0xd5a205f762cf48bf692535c655f0b16c992ff49745fe8313dffccdd0672d0e3d) |
| TitleRegistry | [`0xf556d3e7…1502`](https://sepolia.etherscan.io/tx/0xf556d3e74bbeba5ddbcc70f9a9eef1d2598d2abb7882dfa8c8840298bf751502) |
| BridgeEndpoint | [`0xe01b3880…4d93`](https://sepolia.etherscan.io/tx/0xe01b38801a9219c86808a685b77fcc6f07b8b664c481495bb326a44fb3dc4d93) |
| `setTitleRegistry` | [`0x8f2b5c98…74b6`](https://sepolia.etherscan.io/tx/0x8f2b5c98bff9114bf8607f0e1cd1c3ae91ecdb16816c182ce30dd0fe6ae174b6) |
| `setBridgeEndpoint` | [`0xea4a7e60…8ff9`](https://sepolia.etherscan.io/tx/0xea4a7e6011436449f2971bd62e1346a8c619cb0633ce184d015fc55f82958ff9) |

**Nota Glamsterdam (Sepolia):** primer ETH a dirección nueva necesita ≥204 600 gas. CREATE de contratos: ~8–20 M gas.

---

## Solana Devnet

| Campo | Valor |
|-------|-------|
| Program id | `CUh3m9nzdH9aEfXg9pJLhtSFZf4yHVsbyHTQNPMHRKS` |
| Deploy | `371gqyiMPAE7dWwJq2u4qNrseNr5LPmkaiBSiEuxzv8d6zZEbevbBXRpyXtmyurKB5m2C1EGoUqnftvziYqzzUC4` |
| Config PDA | `7pVEakWWhegtkVgnodgq7fpW2n16qcm4K4dHxKrYy6vz` |
| `initialize_config` | `5VcHyoLYR7Cd2zTbDEAhi6qs5NSSQoMAwkY1zavtZKGZEobXKzpZYoSKR7zeKR226muMsCPCtRBjb26cKt6wyzv7` |
| `initialize_asset` | `MQKdEEng83WHn5fUrKu52weuyiLuVec6RBDmSSBbeNvFVncBnAgJRXM7wqinsRwhTWVuTYSkGHkHkbNJch3NS95` |
| Mint | `J3xdv4fhUvfXasBdnWHTZCGLTgk3RBKNPMQxYkktruFz` |
| Lab USD | `QfLrv6dAFAwc3sfjMiuB4x5W7yPtFrwk7GgJsCEUX2i` |

Explorer: https://explorer.solana.com/address/CUh3m9nzdH9aEfXg9pJLhtSFZf4yHVsbyHTQNPMHRKS?cluster=devnet

Devnet exige sBPF v3 para desplegar. Se cerró el programa anterior `2DvHn2Hxj3HFsbn2iDuBGL4TQAzTomcVCsDTPoZ2h1JL` y se recuperaron 3.103499 SOL.

---

## Relayers

| # | Address | Status |
|---|---------|--------|
| 1 | `0x56fc8EA3e005E32A9D0C73ec88c00fa925e085d0` | `http://127.0.0.1:3101/status` |
| 2 | `0xDaE72d0210A219da9628DDc952ae11Db2c9a2A06` | `http://127.0.0.1:3102/status` |
| 3 | `0x826F5Bb866862fCf2B53823Ee2652CfDb2c8D1af` | `http://127.0.0.1:3103/status` |

POST → 405 (solo GET). El ciclo v2 firmó con r1 y r2; no se rotaron los relayers. Quórum 2-de-3, epoch 1.

---

## Antecedente: despliegue 2026-11-21

El despliegue anterior queda como historia. No es el estado vivo.

| Contrato / cuenta | Dirección anterior |
|-------------------|--------------------|
| IdentityRegistry | `0x2525Db5706d4547B93cF2b608c9809bE2a887EE9` |
| AttestationRegistry | `0x29Ac990fBc054afab565c0270Ae324e48D70603a` |
| TitleRegistry | `0x27fE06348f6937f0f980790EC6963633f2D22F2a` |
| BridgeEndpoint | `0x577f3B58DF21357ED4F8AF6631d2017FAeE38389` |
| Programa Solana | `2DvHn2Hxj3HFsbn2iDuBGL4TQAzTomcVCsDTPoZ2h1JL` (cerrado) |
| Mint | `6HDbgKmdmoBhLjfVNciZiV4tVYDqyTL3LK9Ei6qtQZMU` |

En ese ciclo, emisiones posteriores repitieron el messageId `0xad678faa…`. Ethereum llegó a 5000 y Solana quedó en 1000 hasta el ajuste `mint_to_holder` del 2026-12-24 ([`dNPsfrEr…P1hE`](https://explorer.solana.com/tx/dNPsfrEr8f4JBMxfBxz7unMXrJpBs4zs78NGjZogq6SzYwv4whh7YXUTYSJH1cUGY3j8CJm7AdqhU2Qo8HmP1hE?cluster=devnet)). El holder de laboratorio era `0xbbb…bbb`. La rotación de relayers llevó ese BridgeEndpoint a epoch 2.

La publicación en la VM y el merge a main quedan pendientes de confirmación.

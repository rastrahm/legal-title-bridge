# Demo pública — Legal Title Bridge

> Español · Laboratorio en Sepolia + Solana Devnet. No es producción, no es mainnet y no representa activos legales reales.

**Fecha del plan:** 2026-12-22  
**Actualizado:** 2026-12-28  
**Objetivo:** una demo pública, entendible en un minuto y publicable desde [rastrahm.site](https://rastrahm.site).  
**Regla de avance:** no se escribe código ni se envían transacciones de una fase hasta una orden explícita de esa fase.

La v1 del módulo ya está cerrada (SOLV, 2026-11-23). Este plan cubre el paso siguiente: dejar testnet demostrable, armar un recorrido de visitante y publicar la pieza.

---

## Criterio de “muy impactante”

Un visitante, sin MetaMask ni Phantom, recorre el caso del lote de vino y ve:

1. El título en Ethereum.
2. El espejo en Solana.
3. I2 en verde, leído de las dos cadenas.
4. Una venta DvP.
5. Un replay rechazado.

Cada paso muestra el hash. Quien tenga wallets entra al lab. El aviso de laboratorio queda visible.

---

## Estado actual — 2026-12-28

Demo publicada en [demo.rastrahm.site](https://demo.rastrahm.site).

| Pieza | Estado |
|-------|--------|
| I2 (cuadre de suministros) | **5000 / 5000**, leído en vivo de Sepolia y Solana Devnet |
| Ajuste de suministro | [`dNPsfrEr…P1hE`](https://explorer.solana.com/tx/dNPsfrEr8f4JBMxfBxz7unMXrJpBs4zs78NGjZogq6SzYwv4whh7YXUTYSJH1cUGY3j8CJm7AdqhU2Qo8HmP1hE?cluster=devnet) · 2026-12-24 13:22:38 UTC · `mint_to_holder` de 4000 unidades por el administrador del programa |
| DvP | [`RXJ3ak1Y…5d3K`](https://explorer.solana.com/tx/RXJ3ak1YBPcJGGowLPTr9pXuyfcEUEGKXnktn29fdmY8jHoX2Nnt9N38yHdQGVoeWiZgnhVfbAbHdNr72be5d3K?cluster=devnet) · 2026-11-23 12:48:52 UTC · `request_transfer` con 5 unidades del título y 5 Lab USD al escrow; sin entrega en Ethereum |
| Replay | [`0x2a54e6bf…3a52`](https://sepolia.etherscan.io/tx/0x2a54e6bf26403d247f47c1ae5682a8402fd47e2f47d6aaab10a1650388943a52) rechazado 12 s después del envío aceptado |
| Recorrido | Ocho pasos en `/tour/1` a `/tour/8`, con evidencia fechada en UTC |
| Idioma | `?lang=es` o `?lang=en`, luego preferencia guardada, luego idioma del navegador |
| Relayer | `/status` publica un snapshot I2 de solo lectura cada 60 s; `/messages` queda vacío |
| Node en la VM | 22.22 (carga el snapshot I2 del relayer de forma nativa) |
| Vista previa | Open Graph y Twitter card con imagen 1200x630 |

### Cronología on-chain

| Fecha (UTC) | Hecho | Transacción |
|-----|------|-------------|
| 2026-11-21 16:06:36 | Certificación de existencia (1.º) | [`0xa18204e0…0872`](https://sepolia.etherscan.io/tx/0xa18204e0ee840ab284a633779d303cdb945b421e30dcf9e7dc86ab7e4cbe0872) |
| 2026-11-21 16:06:48 | Certificación de existencia (2.º) | [`0xd59ed985…d1db`](https://sepolia.etherscan.io/tx/0xd59ed98556ad14e8ccf2a9e155c6d5d1396d38c02969448dd9ef8ff798cbd1db) |
| 2026-11-21 16:07:00 | Certificación de estado registral (1.º) | [`0x68ff1a4c…850c`](https://sepolia.etherscan.io/tx/0x68ff1a4cd834a2ab12af5c4216fe194888b4426585b55cf6dff2ab5e864e850c) |
| 2026-11-21 16:07:12 | Certificación de estado registral (2.º) | [`0xb98aef1f…ae05`](https://sepolia.etherscan.io/tx/0xb98aef1f92f6bbde79575ddd9bb2046c173828b3da7c6e4cfa2dc55cdcf6ae05) |
| 2026-11-21 16:07:24 | `createAsset` del lote `0xaaa…aaa` | [`0x085c9938…4f27`](https://sepolia.etherscan.io/tx/0x085c99389ae0b03462d4987b89a80c22723126b38cd830636091b0659cf74f27) |
| 2026-11-21 16:08:00 | `issue` por script, 1000 unidades | [`0x8c8a9eaf…a29c`](https://sepolia.etherscan.io/tx/0x8c8a9eafe8ac22e70f4480c0aa5e3350446e6045cdfece689b21429f8518a29c) |
| 2026-11-21 16:09:36 | P1 primer `submitInbound` (Sol→Eth), aceptado | [`0x507565a4…8736`](https://sepolia.etherscan.io/tx/0x507565a45312f3cf63cc4fa537948ead80328dbbc0640391cdc2c99725d78736) |
| 2026-11-21 16:09:48 | P1 replay, rechazado (`status=0x0`) | [`0x2a54e6bf…3a52`](https://sepolia.etherscan.io/tx/0x2a54e6bf26403d247f47c1ae5682a8402fd47e2f47d6aaab10a1650388943a52) |
| 2026-11-21 17:11:45 | `apply_issue` de la emisión de las 16:08, 1000 unidades | [`4LJ1jKZJ…tN8c`](https://explorer.solana.com/tx/4LJ1jKZJWcSNzQeiKa2KNweMPxsGuNFqDLoXdFzZdQexJ3b1f1QtjByi8n6MNUQES1WkF1BFx6i3TrTYgwY1tN8c?cluster=devnet) |
| 2026-11-21 21:10:12 | `registerAssertion` de identidad del holder `0xbbb…bbb` | [`0x146532b3…2221`](https://sepolia.etherscan.io/tx/0x146532b349a8cdd39c59d372e0a08aa870d3e8e90701d065cfff3f212a672221) |
| 2026-11-21 21:47:36 | `issue` posterior, 1000 unidades | [`0x3455a022…2b12`](https://sepolia.etherscan.io/tx/0x3455a0228c6a7feb6f5434c5c0dbb3434cbf03b3c4c38cbbaea9a60df48a2b12) |
| 2026-11-21 21:47:36 | `issue` desde la UI, 1000 unidades | [`0xa1b9b4b2…b41b`](https://sepolia.etherscan.io/tx/0xa1b9b4b2ad7daa8528b90cc4756c0c7b892e17c181c27c2c1544480cb329b41b) |
| 2026-11-22 11:28:12 | `proposeRotateRelayers` | [`0xb86aa80c…5fd7`](https://sepolia.etherscan.io/tx/0xb86aa80cdc196ba592014d834a3655ace36eb1d77a97018ce727590c33f35fd7) |
| 2026-11-22 13:49:48 | `issue` posterior, 1000 unidades | [`0x2a9be7c4…3edb`](https://sepolia.etherscan.io/tx/0x2a9be7c48fad57f4cfa4b0d03bb59f19121e552502b3190543610a0936b43edb) |
| 2026-11-22 13:50:12 | `issue` posterior, 1000 unidades (Ethereum llega a 5000) | [`0xdcc99250…effd`](https://sepolia.etherscan.io/tx/0xdcc992503f3126750c00c578190320b2c2703d66bf7b30ee64f5ccd9d542effd) |
| 2026-11-23 12:11:38 | DvP previa `request_transfer`, 5 título + 5 Lab USD | [`2z4hyfnX…zHTR`](https://explorer.solana.com/tx/2z4hyfnXuTBEBT9PwzGc37j5EwTHm2xjRNsqoHZV5D4PiHnz2L54tExKYVtsx5o4kAcNhS4QFZr46k4XSLg5zHTR?cluster=devnet) |
| 2026-11-23 12:48:52 | DvP `request_transfer`, 5 título + 5 Lab USD al escrow | [`RXJ3ak1Y…5d3K`](https://explorer.solana.com/tx/RXJ3ak1YBPcJGGowLPTr9pXuyfcEUEGKXnktn29fdmY8jHoX2Nnt9N38yHdQGVoeWiZgnhVfbAbHdNr72be5d3K?cluster=devnet) |
| 2026-11-23 12:52:36 | `executeRotateRelayers` | [`0x40d86eb8…77d6`](https://sepolia.etherscan.io/tx/0x40d86eb8fdffba95d30ba79422c00f12e46a0594fad8b793ddb991cef65077d6) |
| 2026-11-23 12:53:36 | X4 rechazado | [`0x178cd1bc…e4d3`](https://sepolia.etherscan.io/tx/0x178cd1bc6f3ab67f5e27fa98f0c7546765729d3675d152e46d2be87c7a53e4d3) |
| 2026-12-24 13:22:38 | Ajuste `mint_to_holder`, 4000 unidades (Solana llega a 5000) | [`dNPsfrEr…P1hE`](https://explorer.solana.com/tx/dNPsfrEr8f4JBMxfBxz7unMXrJpBs4zs78NGjZogq6SzYwv4whh7YXUTYSJH1cUGY3j8CJm7AdqhU2Qo8HmP1hE?cluster=devnet) |

---

## Foto de testnet — 2026-12-22 (solo lectura, histórica)

| Pieza | Estado |
|-------|--------|
| TitleRegistry Sepolia `0x27fE06348f6937f0f980790EC6963633f2D22F2a` | Vivo. Activo `0xaaa…aaa` Active, ledger íntegro, 5 asientos, **5000** circulando, todo en el holder `0xbbb…bbb` |
| Identidad `0xbbb…bbb` | Vigente hasta 2027-11-24 |
| Certificaciones EXISTENCE / REGISTRAL | Quórum vivo (2+2), vencimientos en noviembre 2027 |
| Programa Solana `2DvHn2Hxj3HFsbn2iDuBGL4TQAzTomcVCsDTPoZ2h1JL` | Vivo. Mint `6HDbgKmdmoBhLjfVNciZiV4tVYDqyTL3LK9Ei6qtQZMU`, **supply 1000** |
| I2 | Ethereum 5000 ≠ Solana 1000 |
| Phantom lab `EDTzyw3P2wwaLu9VyFUs5EjXziCHaSXCQkbJWhDwM4x5` | 90 del título en Solana; 0 en el registro de Ethereum; ~5,06 SOL |
| Relayers | Epoch 2: r1, r2 y deployer. r3 quedó fuera tras la rotación del 23/11 |
| Fondos lab | Roles con ETH de Sepolia. Upgrade authority `9jbUzf…yPGm4` con 0,022 SOL |
| Frontend | Next.js de laboratorio ya existe. Portfolio local en `portfolio/` |
| rastrahm.site | `solidity-web/22/` responde 404. El índice llega hasta el módulo 21 |
| Monitor `/puente` | Lee `NEXT_PUBLIC_RELAYER_URL`; el entorno usa `NEXT_PUBLIC_RELAYER_STATUS_URL`. El JSON del relayer y el schema de la UI no coinciden |

Última actividad on-chain vista: TitleRegistry 2026-11-22; DvP Devnet 2026-11-23 (`RXJ3ak1Y…`).

---

## Orden de trabajo

`0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8`

Testnet primero. Una UI nueva sobre I2 roto muestra el fallo.

Fuera de este corte: X7 / X15 / X28, mutantes, y el post del lab Java.

---

## Fase 0 — Guion de la demo

Cerrar el relato antes de tocar código.

1. Un activo, un ciclo: certificar, emitir, espejar, vender, liquidar.
2. Pantallas del visitante y pantallas del lab.
3. Qué se lee en vivo y qué se muestra como evidencia histórica.
4. Dónde vive: landing en rastrahm.site y app en un host con Node, o export estático si el servidor actual solo sirve HTML.
5. Criterio visual: misma familia del sitio, con aspecto de registro legal.

**Salida:** guion de 6–8 pasos aprobado.

---

## Fase 1 — Auditoría de testnet

Solo lecturas y un informe. Sin transacciones.

1. Listar holders en Ethereum y en Solana, y dónde están las 4000 unidades que Ethereum emitió de más.
2. Ver qué `ISSUE` posteriores al `apply_issue` de 1000 no se espejaron.
3. Ubicar los 910 tokens Solana que no están en Phantom lab.
4. Confirmar mint, escrow, Lab USD (`QfLrv6dAFAwc3sfjMiuB4x5W7yPtFrwk7GgJsCEUX2i`) y epoch 2.
5. Decidir: reparar este activo, o abrir un activo demo limpio.

**Salida:** decisión escrita, reparar o activo nuevo.

---

## Fase 2 — Reparar testnet

Transacciones de laboratorio, con hashes.

1. Si se repara: espejar lo pendiente hasta I2 verde, o emitir un lote nuevo y espejarlo entero.
2. Si es activo nuevo: certificar, emitir, `apply_issue`, I2 verde.
3. Dejar un vendedor y un comprador con título, Lab USD, ETH y SOL de faucet.
4. Correr un DvP completo y anotar saldos antes/después.
5. Rechazar un replay y guardar el hash.
6. Recargar faucet si admin/operator o la authority de Solana quedan cortos.

**Salida:** I2 verde leído de las dos cadenas; DvP y replay con hashes nuevos.

---

## Fase 3 — Relayers en vivo

Hoy el runner de testnet solo expone status local. El loop watch → sign → deliver tiene que correr de verdad para la demo pública.

1. Tres procesos que observen Sepolia y Devnet, firmen 2-de-3 y entreguen.
2. API GET `/status` y `/messages` con el mismo JSON que espera la UI.
3. Unificar `NEXT_PUBLIC_RELAYER_URL` y `NEXT_PUBLIC_RELAYER_STATUS_URL`.
4. Que `/puente` lea I2 de la cadena. El store demo de “Lote Rioja 2019” queda para Playwright.

**Salida:** un `issue` nuevo aparece en `/puente` y se aplica en Solana sin script manual.

---

## Fase 4 — Recorrido visitante

Sobre el frontend que ya existe.

1. Home que cuente el caso del vino, con I2 leído on-chain.
2. Ficha del activo con titulares, certificaciones, asientos y links a explorer.
3. Timeline del puente: mensaje, quórum, mint, DvP.
4. Un control “ver rechazo” que abra el replay fallido.
5. Entrada al lab para wallets, separada del tour.
6. Estados de RPC caído, red incorrecta y certificación vencida, en lenguaje de visitante.

**Salida:** se puede recorrer sin MetaMask ni Phantom, contra testnet.

---

## Fase 5 — Aspecto

La UI actual es de laboratorio: slate, ayuda colapsable, hashes crudos.

1. Tipografía, color y ritmo del sitio.
2. Nombre humano del lote, depósito fiscal, roles.
3. Ethereum a la izquierda, Solana a la derecha, el puente al centro.
4. Móvil usable. ES/EN.

**Salida:** la home y el tour se pueden mostrar en una captura de LinkedIn.

---

## Fase 6 — Host y seguridad

rastrahm.site hoy publica HTML estático. La app Next.js necesita proceso, RPC y relayers.

1. Elegir host: VM de GCP con Node, o export estático más relayers aparte.
2. HTTPS, CSP con los RPC y la URL pública del relayer.
3. Claves de relayer y roles fuera del repo y fuera del browser.
4. Relayers solo GET hacia internet; la firma queda en el servidor.
5. Healthcheck: si un RPC cae, la demo lo dice.

**Salida:** URL pública estable, tour y lab funcionando.

---

## Fase 7 — Sitio

1. Publicar `solidity-web/22/` con la landing de `portfolio/`, más el botón a la app viva.
2. Poner el puente en Selected Projects.
3. Enlazar artículo, GitHub, GitLab y explorers.
4. Aviso de laboratorio, sin mainnet ni activo legal real.

**Salida:** desde la home de rastrahm.site se llega a la demo en dos clics.

---

## Fase 8 — Evidencia y post

1. Actualizar `DEPLOY-TESTNET` con hashes de esta pasada.
2. Capturas nuevas del tour y del lab.
3. Video corto, 60–90 s (opcional; es lo que más se comparte).
4. Post LinkedIn ES y después EN, con la URL viva. El titular del perfil se queda en payments.

**Salida:** URL, hashes y post listos. Publicar LinkedIn queda para una orden aparte.

---

## Referencias

- Plan v1: [`planificacion-ES.md`](./planificacion-ES.md)
- Evidencia testnet v1: [`DEPLOY-TESTNET-ES.md`](./DEPLOY-TESTNET-ES.md)
- Direcciones: `shared/deployments/sepolia-devnet.json`
- Landing local: [`../portfolio/`](../portfolio/)
- Artículo: tokenizar sin reinventar la rueda (marco legal UE)

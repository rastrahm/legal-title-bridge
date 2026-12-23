# Demo pública — Legal Title Bridge

> Español · Laboratorio en Sepolia + Solana Devnet. No es producción, no es mainnet y no representa activos legales reales.

**Fecha del plan:** 2026-12-22  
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

## Foto de testnet — 2026-12-22 (solo lectura)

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

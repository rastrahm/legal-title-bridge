# Legal Title Bridge — Módulo 22

Puente Ethereum ↔ Solana para títulos legales (vino en depósito fiscal, v1). Laboratorio en redes locales y de prueba (**Sepolia** + **Solana Devnet**). No es producción ni asesoramiento legal.

Demo público de laboratorio: [https://demo.rastrahm.site](https://demo.rastrahm.site) — solo Sepolia + Solana Devnet. No es mainnet, no es producción y no es un activo legal real.

Rutas del demo publicado:

- Inicio: [https://demo.rastrahm.site/](https://demo.rastrahm.site/)
- Recorrido: [https://demo.rastrahm.site/tour](https://demo.rastrahm.site/tour) · [1](https://demo.rastrahm.site/tour/1) · [2](https://demo.rastrahm.site/tour/2) · [3](https://demo.rastrahm.site/tour/3) · [4](https://demo.rastrahm.site/tour/4) · [5](https://demo.rastrahm.site/tour/5) · [6](https://demo.rastrahm.site/tour/6) · [7](https://demo.rastrahm.site/tour/7) · [8](https://demo.rastrahm.site/tour/8)
- Explorador: [https://demo.rastrahm.site/activos](https://demo.rastrahm.site/activos)
- Lote demo: [https://demo.rastrahm.site/activos/0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa](https://demo.rastrahm.site/activos/0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa)
- Comprador: [https://demo.rastrahm.site/comprador](https://demo.rastrahm.site/comprador)
- Cartera: [https://demo.rastrahm.site/cartera](https://demo.rastrahm.site/cartera) · [comprar](https://demo.rastrahm.site/cartera/comprar) · [vender](https://demo.rastrahm.site/cartera/vender) · [firmar](https://demo.rastrahm.site/cartera/firmar)
- Operador: [https://demo.rastrahm.site/operador](https://demo.rastrahm.site/operador)
- Verificador: [https://demo.rastrahm.site/verificador](https://demo.rastrahm.site/verificador)
- Puente: [https://demo.rastrahm.site/puente](https://demo.rastrahm.site/puente)

## Estado (v1 lab · 2026-12-28)

| Fase | Estado |
|------|--------|
| BOOT → **SOLV** | ✅ Cerradas |
| D1–D14 | ✅ Cerradas |
| Protocolo v2 en Sepolia + Solana Devnet | ✅ I2 **2000 / 2000** |
| Demo publicada | Sirve el protocolo v2 en Sepolia y Solana Devnet, solo laboratorio |

Laboratorio: Sepolia + Solana Devnet, sin mainnet ni activo legal real.

Autorización: no se codea una fase sin `Autorizo Fase <ID>`.

## Stack

| Pieza | Versión |
|-------|---------|
| Solidity / solc | **0.8.37** (Cancun) |
| Foundry | forge **1.5.1-stable** (`~/.foundry/bin`) |
| OpenZeppelin | **v5.2.0** |
| Anchor | **0.31.1** |
| Solana CLI | **2.2.20** (Agave) |
| Node / npm | **v22** (`.nvmrc`) |
| Next.js / React / Tailwind | 16 / 19 / 4.x |

> Nota PATH: el `forge` de nvm **no** es Foundry. Usar `export PATH="$HOME/.foundry/bin:$PATH"`.

## Quickstart

```bash
export PATH="$HOME/.foundry/bin:$PATH"
nvm use 22
cp .env.example .env
make hooks
make check          # gate completo (incluye EXTATK)
```

Testnet lab: ver [`doc/DEPLOY-TESTNET-ES.md`](doc/DEPLOY-TESTNET-ES.md) y `NEXT_PUBLIC_NETWORK_ID=sepolia-devnet` en `frontend/.env.local`.

## Docs

Índice completo: [`doc/README-ES.md`](doc/README-ES.md) · [`doc/README-EN.md`](doc/README-EN.md) (todos los `*-ES.md` tienen gemelo `*-EN.md`).

| Doc | Contenido |
|-----|-----------|
| [`doc/planificacion-ES.md`](doc/planificacion-ES.md) / [EN](doc/planificacion-EN.md) | Plan y fases |
| [`doc/hitos-ES.md`](doc/hitos-ES.md) / [EN](doc/hitos-EN.md) | Tablero operativo |
| [`doc/casos-de-uso-ES.md`](doc/casos-de-uso-ES.md) / [EN](doc/casos-de-uso-EN.md) | Casos de uso |
| [`doc/manual-de-ayuda-ES.md`](doc/manual-de-ayuda-ES.md) / [EN](doc/manual-de-ayuda-EN.md) | UI paso a paso |
| [`doc/DEPLOY-TESTNET-ES.md`](doc/DEPLOY-TESTNET-ES.md) / [EN](doc/DEPLOY-TESTNET-EN.md) | Evidencia Sepolia + Devnet |
| [`doc/INVARIANTES-ES.md`](doc/INVARIANTES-ES.md) / [EN](doc/INVARIANTES-EN.md) | I1–I9 |
| [`doc/GAS-ES.md`](doc/GAS-ES.md) / [EN](doc/GAS-EN.md) | Hot paths + snapshot |
| [`doc/SWC-AUDIT-ES.md`](doc/SWC-AUDIT-ES.md) / [EN](doc/SWC-AUDIT-EN.md) | Estático C4 |
| [`portfolio/`](portfolio/) | Landing portfolio (ES/EN) |

Capturas UI: `doc/front-screenshots/`. Video walkthrough: pendiente (las capturas cubren el tour v1).

## Remotos

- GitHub: `github` → `rastrahm/legal-title-bridge`
- GitLab: `gitlab` → `rastrahm/legal-title-bridge`

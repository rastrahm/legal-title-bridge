# Legal Title Bridge — Module 22

Ethereum ↔ Solana legal-title bridge (bonded wine lot, v1 lab). Target testnets: **Sepolia** + **Solana Devnet**. Not production; not legal advice.

Public lab demo: [https://demo.rastrahm.site](https://demo.rastrahm.site) — laboratory on Sepolia + Solana Devnet only. Not mainnet, not production, not a real legal asset.

Published demo routes:

- Home: [https://demo.rastrahm.site/](https://demo.rastrahm.site/)
- Tour: [https://demo.rastrahm.site/tour](https://demo.rastrahm.site/tour) · [1](https://demo.rastrahm.site/tour/1) · [2](https://demo.rastrahm.site/tour/2) · [3](https://demo.rastrahm.site/tour/3) · [4](https://demo.rastrahm.site/tour/4) · [5](https://demo.rastrahm.site/tour/5) · [6](https://demo.rastrahm.site/tour/6) · [7](https://demo.rastrahm.site/tour/7) · [8](https://demo.rastrahm.site/tour/8)
- Explorer: [https://demo.rastrahm.site/activos](https://demo.rastrahm.site/activos)
- Demo lot: [https://demo.rastrahm.site/activos/0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa](https://demo.rastrahm.site/activos/0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa)
- Buyer: [https://demo.rastrahm.site/comprador](https://demo.rastrahm.site/comprador)
- Wallet: [https://demo.rastrahm.site/cartera](https://demo.rastrahm.site/cartera) · [buy](https://demo.rastrahm.site/cartera/comprar) · [sell](https://demo.rastrahm.site/cartera/vender) · [sign](https://demo.rastrahm.site/cartera/firmar)
- Operator: [https://demo.rastrahm.site/operador](https://demo.rastrahm.site/operador)
- Verifier: [https://demo.rastrahm.site/verificador](https://demo.rastrahm.site/verificador)
- Bridge: [https://demo.rastrahm.site/puente](https://demo.rastrahm.site/puente)

**Status (2026-12-28):** BOOT→**SOLV** closed · protocol v2 on Sepolia + Solana Devnet · lab I2 **2000 / 2000**. The published demo still serves the previous deployment until a new publication. Laboratory only: no mainnet and no real legal asset.

## Quickstart

```bash
export PATH="$HOME/.foundry/bin:$PATH"
nvm use 22
make check
```

## Docs

Full bilingual index: [`doc/README-EN.md`](doc/README-EN.md) · [`doc/README-ES.md`](doc/README-ES.md) (every `*-ES.md` has an `*-EN.md` twin).

- Spanish module README: [`README-ES.md`](README-ES.md)
- Planning: [`doc/planificacion-EN.md`](doc/planificacion-EN.md)
- Use cases / help: [`doc/casos-de-uso-EN.md`](doc/casos-de-uso-EN.md) · [`doc/manual-de-ayuda-EN.md`](doc/manual-de-ayuda-EN.md)
- Testnet: [`doc/DEPLOY-TESTNET-EN.md`](doc/DEPLOY-TESTNET-EN.md)
- Portfolio: [`portfolio/`](portfolio/)

Phase gate: do not implement a phase until `Autorizo Fase <ID>`.

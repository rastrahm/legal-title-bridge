/**
 * Pinned visitor-tour copy (ES/EN). Always shown; never behind a collapsible help.
 */

import type { Locale } from "@/lib/i18n";

import type { TourStepId } from "./steps";

export interface TourStepCopy {
  title: string;
  explain: string;
  fact: string;
}

const es: Record<TourStepId, TourStepCopy> = {
  1: {
    title: "El lote de vino",
    explain:
      "Un título legal tokenizado: el lote vive en Ethereum. Solana solo refleja el mismo activo. Sin billetera podés leer el estado.",
    fact: "El activo demo es 0xaaa…aaa. Ethereum manda; el frontend no es la fuente de verdad.",
  },
  2: {
    title: "Certificar el título",
    explain:
      "Antes de emitir, el verificador deja constancia de existencia y estado registral. El quórum de certificación tiene que estar vigente.",
    fact: "Sin certificación activa, issue revierte (I7). El hash de registerAssertion queda en Sepolia.",
  },
  3: {
    title: "Emitir en Ethereum",
    explain:
      "El issuer emite unidades al holder. Ethereum aumenta el circulante y anota el asiento en el ledger encadenado.",
    fact: "La tx de issue en Sepolia es la evidencia de que el suministro nació en Ethereum.",
  },
  4: {
    title: "Espejar en Solana",
    explain:
      "Ethereum ya emitió. El relayer entrega ISSUE. Solana acuña Token-2022 al mismo titular. El supply del mint tiene que coincidir con el circulante de Ethereum.",
    fact: "messageId del ISSUE y la firma apply_issue tienen que poder abrirse en los explorers.",
  },
  5: {
    title: "Cuadrar I2",
    explain:
      "I2 compara el circulante de Ethereum con el supply emitido en Solana. Verde solo si las dos lecturas on-chain coinciden.",
    fact: "I2 se ve en verde solo si las dos lecturas on-chain coinciden; si no coinciden, se ve en rojo. La lectura viva de abajo es la que manda.",
  },
  6: {
    title: "Venta DvP",
    explain:
      "Vendedor y comprador firman en Phantom: título y Lab USD entran al escrow. Después el puente lleva TRANSFER_REQUEST a Ethereum.",
    fact: "La firma DvP de Devnet y el mint del título se abren completos en el explorer.",
  },
  7: {
    title: "Replay rechazado",
    explain:
      "Reenviar un messageId ya procesado tiene que fallar. El puente no aplica dos veces el mismo mensaje.",
    fact: "La fila del replay va en rojo. P1 dejó processed=true; el segundo submit revierte.",
  },
  8: {
    title: "Entrar al laboratorio",
    explain:
      "El recorrido no firma. Si tenés MetaMask y Phantom, las pantallas de lab (operador, verificador, cartera) siguen ahí.",
    fact: "Aviso de laboratorio: Sepolia + Devnet, sin mainnet ni activo legal real.",
  },
};

const en: Record<TourStepId, TourStepCopy> = {
  1: {
    title: "The wine lot",
    explain:
      "A tokenized legal title: the lot lives on Ethereum. Solana only mirrors the same asset. You can read state without a wallet.",
    fact: "The demo asset is 0xaaa…aaa. Ethereum is authoritative; the frontend is not the source of truth.",
  },
  2: {
    title: "Certify the title",
    explain:
      "Before issuance, the verifier records existence and registral status. The certification quorum must still be live.",
    fact: "Without active certification, issue reverts (I7). The registerAssertion hash stays on Sepolia.",
  },
  3: {
    title: "Issue on Ethereum",
    explain:
      "The issuer mints units to the holder. Ethereum increases circulating supply and appends a chained ledger entry.",
    fact: "The Sepolia issue tx is the evidence that supply originated on Ethereum.",
  },
  4: {
    title: "Mirror on Solana",
    explain:
      "Ethereum already issued. The relayer delivers ISSUE. Solana mints Token-2022 to the same holder. Mint supply must match Ethereum circulating.",
    fact: "The ISSUE messageId and the apply_issue signature must open on the explorers.",
  },
  5: {
    title: "Check I2",
    explain:
      "I2 compares Ethereum circulating supply with Solana issued supply. Green only when both on-chain reads match.",
    fact: "I2 looks green only when the two on-chain reads match; if they diverge, it looks red. The live reading below is what counts.",
  },
  6: {
    title: "DvP sale",
    explain:
      "Seller and buyer sign in Phantom: title and Lab USD enter escrow. Then the bridge carries TRANSFER_REQUEST to Ethereum.",
    fact: "The full Devnet DvP signature and the title mint open on the explorer.",
  },
  7: {
    title: "Rejected replay",
    explain:
      "Resubmitting an already processed messageId must fail. The bridge never applies the same message twice.",
    fact: "The replay row is red. P1 left processed=true; the second submit reverts.",
  },
  8: {
    title: "Enter the lab",
    explain:
      "The tour does not sign. If you have MetaMask and Phantom, the lab screens (operator, verifier, wallet) stay available.",
    fact: "Lab notice: Sepolia + Devnet, no mainnet and no real legal asset.",
  },
};

const byLocale: Record<Locale, Record<TourStepId, TourStepCopy>> = { es, en };

/** Pinned explanation for one tour step. */
export function getTourStepCopy(
  step: TourStepId,
  locale: Locale,
): TourStepCopy {
  return byLocale[locale][step];
}

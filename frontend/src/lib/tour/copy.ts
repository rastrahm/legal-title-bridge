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
    fact: "El Lote Rioja 2019 se dio de alta en Ethereum con el identificador 0xaaa…aaa. Ethereum manda; esta interfaz no es la fuente de verdad.",
  },
  2: {
    title: "Certificar el título",
    explain:
      "Antes de emitir, dos certificadores dejan constancia de la existencia del lote y de su estado registral. El quórum de certificación tiene que estar vigente.",
    fact: "Sin certificación vigente, el contrato rechaza la emisión. La identidad del vendedor y del comprador se registró primero. Después quedaron las dos certificaciones del lote, antes de la primera emisión.",
  },
  3: {
    title: "Emitir en Ethereum",
    explain:
      "El emisor emite unidades al titular. Ethereum aumenta el circulante y anota el asiento en el registro encadenado.",
    fact: "Hubo dos emisiones idénticas de 1000 unidades. Cada una tiene su propio messageId, porque el paquete lleva un nonce distinto.",
  },
  4: {
    title: "Espejar en Solana",
    explain:
      "Ethereum ya emitió. Los relayers firman el mensaje ISSUE y Solana acuña las unidades Token-2022. El suministro del mint tiene que coincidir con el circulante de Ethereum.",
    fact: "El messageId identifica el mensaje y no tiene página en el explorador. Cada apply_issue acuñó 1000 unidades y sí se abre en el explorador de Solana.",
  },
  5: {
    title: "Cuadre de suministros (I2)",
    explain:
      "El cuadre de suministros (I2) compara el circulante de Ethereum con el suministro emitido en Solana. Las dos emisiones idénticas de 1000 unidades se aplicaron las dos en Solana, sin un ajuste manual.",
    fact: "El cuadre se ve en verde solo si las dos lecturas on-chain coinciden; si no coinciden, se ve en rojo. La lectura en vivo de abajo es la que manda.",
  },
  6: {
    title: "Venta contra pago (DvP)",
    explain:
      "Vendedor y comprador firman en Phantom: el título y los Lab USD entran a un depósito en garantía. Después, el puente lleva la solicitud TRANSFER_REQUEST a Ethereum.",
    fact: "La compraventa tiene cuatro transacciones: el depósito en Solana, la entrega en Ethereum, la decisión del operador y la liquidación en Solana.",
  },
  7: {
    title: "Reenvío rechazado",
    explain:
      "Reenviar un messageId ya procesado tiene que fallar. El puente no aplica dos veces el mismo mensaje.",
    fact: "El primer envío entrante fue aceptado en Ethereum. El segundo envío del mismo mensaje fue rechazado y su fila aparece en rojo.",
  },
  8: {
    title: "Entrar al laboratorio",
    explain:
      "El recorrido no firma. Las pantallas de laboratorio (Operador, Verificador, Comprador y Cartera) siguen disponibles para explorarlas.",
    fact: "Aviso de laboratorio: Sepolia + Solana Devnet, sin mainnet ni activo legal real.",
  },
};

const en: Record<TourStepId, TourStepCopy> = {
  1: {
    title: "The wine lot",
    explain:
      "A tokenized legal title: the lot lives on Ethereum. Solana only mirrors the same asset. You can read state without a wallet.",
    fact: "The Rioja 2019 Lot was created on Ethereum with the identifier 0xaaa…aaa. Ethereum is authoritative; this interface is not the source of truth.",
  },
  2: {
    title: "Certify the title",
    explain:
      "Before issuance, two certifiers record the lot's existence and registry status. The certification quorum must still be active.",
    fact: "Without an active certification, the contract rejects issuance. Seller and buyer identity were registered first. Both lot certifications were then recorded before the first issuance.",
  },
  3: {
    title: "Issue on Ethereum",
    explain:
      "The issuer issues units to the holder. Ethereum increases circulating supply and appends a chained ledger entry.",
    fact: "There were two identical issuances of 1000 units. Each one has its own messageId, because the packet carries a different nonce.",
  },
  4: {
    title: "Mirror on Solana",
    explain:
      "Ethereum already issued. Relayers sign the ISSUE message and Solana mints the Token-2022 units. Mint supply must match Ethereum circulating supply.",
    fact: "The messageId identifies the message and has no explorer page. Each apply_issue minted 1000 units and does open on the Solana explorer.",
  },
  5: {
    title: "Supply reconciliation (I2)",
    explain:
      "Supply reconciliation (I2) compares Ethereum circulating supply with Solana issued supply. Both identical issuances of 1000 units were applied on Solana, with no manual adjustment.",
    fact: "The reconciliation looks green only when the two on-chain reads match; if they diverge, it looks red. The live reading below is what counts.",
  },
  6: {
    title: "Delivery-versus-payment sale (DvP)",
    explain:
      "Seller and buyer sign in Phantom: title and Lab USD enter escrow. Then the bridge carries the TRANSFER_REQUEST to Ethereum.",
    fact: "The trade has four transactions: the Solana escrow, the Ethereum delivery, the operator decision, and the Solana settlement.",
  },
  7: {
    title: "Rejected replay",
    explain:
      "Resubmitting an already processed messageId must fail. The bridge never applies the same message twice.",
    fact: "The first inbound submission was accepted on Ethereum. The second submission of the same message was rejected and its row is shown in red.",
  },
  8: {
    title: "Enter the lab",
    explain:
      "The tour does not sign. The lab screens (Operator, Verifier, Buyer and Wallet) remain available to explore.",
    fact: "Lab notice: Sepolia + Solana Devnet, no mainnet and no real legal asset.",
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

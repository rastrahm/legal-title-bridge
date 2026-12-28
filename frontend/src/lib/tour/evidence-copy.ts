/**
 * Localized labels and details for the documented tour evidence.
 */

import type { Locale } from "@/lib/i18n";

export type EvidenceKey =
  | "certifyExistence"
  | "certifyRegistry"
  | "createAsset"
  | "issueScript"
  | "issueMessageId"
  | "inboundAccepted"
  | "inboundReplay"
  | "inboundMessageId"
  | "applyIssue"
  | "registerIdentity"
  | "issueSecond"
  | "issueSecondMessageId"
  | "applyIssueSecond"
  | "dvpEscrow"
  | "dvpTransferId"
  | "dvpInbound"
  | "dvpDecide"
  | "dvpApply"
  | "mint";

export interface EvidenceText {
  label: string;
  detail?: string;
}

export const EVIDENCE_COPY: Record<Locale, Record<EvidenceKey, EvidenceText>> =
  {
    es: {
      certifyExistence: {
        label: "Certificación del lote: existencia (AttestationRegistry)",
      },
      certifyRegistry: {
        label: "Certificación del lote: estado registral (AttestationRegistry)",
        detail: "El segundo certificador completó el quórum de certificación del lote en AttestationRegistry. Es un registro previo a la emisión, no un mensaje del puente.",
      },
      createAsset: {
        label: "Alta del lote (TitleRegistry.createAsset)",
        detail:
          "Alta del lote en TitleRegistry, en Ethereum. Es un registro previo a la emisión, no un mensaje del puente.",
      },
      issueScript: {
        label: "Primera emisión de 1000 unidades (TitleRegistry.issue)",
        detail:
          "Primera emisión de 1000 unidades en Ethereum. El nonce del paquete hizo que su messageId fuera distinto del de la segunda emisión idéntica.",
      },
      issueMessageId: { label: "messageId de la primera emisión" },
      issueSecond: {
        label: "Segunda emisión idéntica de 1000 unidades (TitleRegistry.issue)",
        detail:
          "Segunda emisión con el mismo lote, la misma cantidad y el mismo titular. El nonce cambió y el messageId no se repitió.",
      },
      issueSecondMessageId: { label: "messageId de la segunda emisión" },
      inboundAccepted: {
        label: "Primer envío entrante, aceptado (BridgeEndpoint.submitInbound)",
        detail:
          "Prueba de laboratorio: un mensaje entrante con dos firmas de relayer fue aceptado por BridgeEndpoint en Ethereum.",
      },
      inboundReplay: {
        label: "Reenvío del mismo mensaje, rechazado (BridgeEndpoint.submitInbound)",
        detail:
          "Doce segundos después se reenvió exactamente el mismo mensaje. Ethereum revirtió la transacción porque ese messageId ya se había procesado.",
      },
      inboundMessageId: { label: "messageId del mensaje entrante" },
      applyIssue: {
        label: "Aplicación de la primera emisión en Solana (apply_issue)",
        detail:
          "apply_issue aplicó en Solana Devnet la primera emisión: verificó dos firmas de relayer y acuñó 1000 unidades.",
      },
      applyIssueSecond: {
        label: "Aplicación de la segunda emisión en Solana (apply_issue)",
        detail:
          "El segundo apply_issue acuñó otras 1000 unidades. Las dos emisiones idénticas quedaron aplicadas y el suministro llegó a 2000.",
      },
      registerIdentity: {
        label: "Registro de identidad del titular (IdentityRegistry.registerAssertion)",
      },
      dvpEscrow: {
        label: "Depósito en garantía de la compraventa (request_transfer)",
        detail:
          "La compraventa ejecutó request_transfer en Solana Devnet y movió 5 unidades del título y 5 Lab USD al depósito en garantía.",
      },
      dvpTransferId: { label: "transferId de la compraventa" },
      dvpInbound: {
        label: "Entrega de la solicitud en Ethereum (BridgeEndpoint.submitInbound)",
        detail:
          "Los relayers entregaron el TRANSFER_REQUEST en Ethereum. El messageId quedó procesado.",
      },
      dvpDecide: {
        label: "Decisión de la compraventa (TitleRegistry.decide)",
        detail:
          "El operador aprobó la solicitud. Ethereum emitió el TRANSFER_DECISION con quórum pendiente de aplicar en Solana.",
      },
      dvpApply: {
        label: "Liquidación en Solana (apply_decision)",
        detail:
          "apply_decision liberó el depósito: 5 unidades del título pasaron al comprador y 5 Lab USD al vendedor.",
      },
      mint: { label: "Mint del título" },
    },
    en: {
      certifyExistence: {
        label: "Lot certification: existence (AttestationRegistry)",
      },
      certifyRegistry: {
        label: "Lot certification: registry status (AttestationRegistry)",
        detail: "The second certifier completed the lot certification quorum on AttestationRegistry. This is a pre-issuance record, not a bridge message.",
      },
      createAsset: {
        label: "Lot creation (TitleRegistry.createAsset)",
        detail:
          "Lot creation on TitleRegistry, on Ethereum. This is a pre-issuance record, not a bridge message.",
      },
      issueScript: {
        label: "First issuance of 1000 units (TitleRegistry.issue)",
        detail:
          "First issuance of 1000 units on Ethereum. The packet nonce made its messageId different from the second identical issuance.",
      },
      issueMessageId: { label: "First issuance messageId" },
      issueSecond: {
        label: "Second identical issuance of 1000 units (TitleRegistry.issue)",
        detail:
          "Second issuance with the same lot, amount and holder. The nonce changed and the messageId was not reused.",
      },
      issueSecondMessageId: { label: "Second issuance messageId" },
      inboundAccepted: {
        label: "First inbound submission, accepted (BridgeEndpoint.submitInbound)",
        detail:
          "Lab test: an inbound message carrying two relayer signatures was accepted by BridgeEndpoint on Ethereum.",
      },
      inboundReplay: {
        label: "Resubmission of the same message, rejected (BridgeEndpoint.submitInbound)",
        detail:
          "Twelve seconds later the exact same message was sent again. Ethereum reverted the transaction because that messageId had already been processed.",
      },
      inboundMessageId: { label: "Inbound messageId" },
      applyIssue: {
        label: "First issuance applied on Solana (apply_issue)",
        detail:
          "apply_issue applied the first issuance on Solana Devnet: it checked two relayer signatures and minted 1000 units.",
      },
      applyIssueSecond: {
        label: "Second issuance applied on Solana (apply_issue)",
        detail:
          "The second apply_issue minted another 1000 units. Both identical issuances were applied and supply reached 2000.",
      },
      registerIdentity: {
        label: "Holder identity registration (IdentityRegistry.registerAssertion)",
      },
      dvpEscrow: {
        label: "Trade escrow deposit (request_transfer)",
        detail:
          "The trade ran request_transfer on Solana Devnet and moved 5 title units and 5 Lab USD into escrow.",
      },
      dvpTransferId: { label: "Trade transferId" },
      dvpInbound: {
        label: "Request delivered on Ethereum (BridgeEndpoint.submitInbound)",
        detail:
          "The relayers delivered the TRANSFER_REQUEST on Ethereum. The messageId was marked processed.",
      },
      dvpDecide: {
        label: "Trade decision (TitleRegistry.decide)",
        detail:
          "The operator approved the request. Ethereum emitted the TRANSFER_DECISION to be applied on Solana.",
      },
      dvpApply: {
        label: "Settlement on Solana (apply_decision)",
        detail:
          "apply_decision released escrow: 5 title units went to the buyer and 5 Lab USD went to the seller.",
      },
      mint: { label: "Title mint" },
    },
  };

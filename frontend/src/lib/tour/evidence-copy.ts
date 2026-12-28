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
  | "issueUi"
  | "dvpEscrow"
  | "dvpTransferId"
  | "supplyAdjustment"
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
          "Emisión inicial de 1000 unidades en Ethereum. Generó el mensaje ISSUE que después se aplicó en Solana Devnet con apply_issue.",
      },
      issueMessageId: { label: "messageId de la emisión" },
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
        label: "Aplicación de la emisión en Solana (apply_issue)",
        detail:
          "apply_issue aplicó en Solana Devnet la emisión inicial de las 16:08 UTC: verificó dos firmas de relayer y acuñó 1000 unidades.",
      },
      registerIdentity: {
        label: "Registro de identidad del titular (IdentityRegistry.registerAssertion)",
      },
      issueUi: {
        label: "Emisión posterior desde la interfaz (TitleRegistry.issue)",
        detail:
          "Emisión aparte de otras 1000 unidades, hecha desde la interfaz después de apply_issue. Repitió el mismo messageId y no tiene una entrega propia en Solana.",
      },
      dvpEscrow: {
        label: "Depósito en garantía de la compraventa (request_transfer)",
        detail:
          "La compraventa ejecutó request_transfer en Solana Devnet y movió 5 unidades del título y 5 Lab USD al depósito en garantía. No hay entrega de esta solicitud en Ethereum.",
      },
      dvpTransferId: { label: "transferId de la compraventa" },
      supplyAdjustment: {
        label: "Ajuste de suministro en Solana (mint_to_holder)",
        detail:
          "Ajuste de laboratorio hecho por el administrador del programa: acuñó 4000 unidades en Solana para igualar las 5000 de Ethereum. No es un mensaje del puente.",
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
          "Initial issuance of 1000 units on Ethereum. It produced the ISSUE message later applied on Solana Devnet with apply_issue.",
      },
      issueMessageId: { label: "Issuance messageId" },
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
        label: "Issuance applied on Solana (apply_issue)",
        detail:
          "apply_issue applied the initial 16:08 UTC issuance on Solana Devnet: it checked two relayer signatures and minted 1000 units.",
      },
      registerIdentity: {
        label: "Holder identity registration (IdentityRegistry.registerAssertion)",
      },
      issueUi: {
        label: "Later issuance from the interface (TitleRegistry.issue)",
        detail:
          "A separate issuance of another 1000 units, made from the interface after apply_issue. It reused the same messageId and has no delivery of its own on Solana.",
      },
      dvpEscrow: {
        label: "Trade escrow deposit (request_transfer)",
        detail:
          "The trade ran request_transfer on Solana Devnet and moved 5 title units and 5 Lab USD into escrow. There is no delivery of this request on Ethereum.",
      },
      dvpTransferId: { label: "Trade transferId" },
      supplyAdjustment: {
        label: "Solana supply adjustment (mint_to_holder)",
        detail:
          "Lab adjustment made by the program administrator: it minted 4000 units on Solana to match the 5000 on Ethereum. It is not a bridge message.",
      },
      mint: { label: "Title mint" },
    },
  };

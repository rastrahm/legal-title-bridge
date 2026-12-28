/**
 * Display-time localization for messages produced by wallet, DvP and registry helpers.
 * Unknown messages are returned unchanged.
 */

import type { Locale } from "@/lib/i18n";

interface Rule {
  match: RegExp;
  es: string;
  en: string;
}

const RULES: Rule[] = [
  {
    match: /^MetaMask not found/,
    es: "No se encontró MetaMask. Desbloqueá MetaMask, desactivá Phantom como billetera de Ethereum predeterminada y recargá.",
    en: "MetaMask not found. Unlock MetaMask, disable Phantom as the default Ethereum wallet, and reload.",
  },
  {
    match: /^No MetaMask account selected/,
    es: "No hay ninguna cuenta de MetaMask seleccionada.",
    en: "No MetaMask account selected.",
  },
  {
    match: /^Phantom (not found|no encontrado)/,
    es: "No se encontró Phantom. Instalalo y usá Devnet.",
    en: "Phantom not found. Install it and use Devnet.",
  },
  {
    match: /^(genesis RPC HTTP|getGenesisHash failed)/,
    es: "No se pudo consultar la red de Solana.",
    en: "Could not query the Solana network.",
  },
  {
    match: /^invalid chainId/,
    es: "La billetera informó una red inválida.",
    en: "The wallet reported an invalid network.",
  },
  {
    match: /user rejected|user denied|rejected the request/i,
    es: "Rechazaste la solicitud en la billetera.",
    en: "You rejected the request in your wallet.",
  },
  {
    match: /^Cambiá Phantom a la cuenta vendedor \(([^)]+)\)/,
    es: "Cambiá Phantom a la cuenta del vendedor ($1)",
    en: "Switch Phantom to the seller account ($1)",
  },
  {
    match: /^Cambiá Phantom a la cuenta comprador \(([^)]+)\)/,
    es: "Cambiá Phantom a la cuenta del comprador ($1)",
    en: "Switch Phantom to the buyer account ($1)",
  },
  {
    match: /^Timeout esperando cuenta Phantom/,
    es: "Se agotó la espera de la cuenta de Phantom. Cambiá de cuenta y reintentá.",
    en: "Timed out waiting for the Phantom account. Switch accounts and retry.",
  },
  {
    match: /^Phantom no expone signTransaction/,
    es: "Esta versión de Phantom no permite firmar la transacción.",
    en: "This Phantom version cannot sign the transaction.",
  },
  {
    match: /^Conectá Phantom primero/,
    es: "Conectá Phantom primero.",
    en: "Connect Phantom first.",
  },
  {
    match: /^(Vendedor y comprador deben ser cuentas distintas|No podés cerrar un DvP comprándote)/,
    es: "Vendedor y comprador deben ser cuentas distintas de Phantom.",
    en: "Seller and buyer must be different Phantom accounts.",
  },
  {
    match: /^(Indicá el payment mint|Falta Lab USD)/,
    es: "El pago en Lab USD no está configurado en este entorno.",
    en: "Lab USD payment is not configured in this environment.",
  },
  {
    match: /^Vendedor o comprador no son pubkeys/,
    es: "El vendedor o el comprador no es una cuenta real de Solana.",
    en: "The seller or the buyer is not a real Solana account.",
  },
  {
    match: /^Aprobá en Phantom el allowance/,
    es: "Aprobá en Phantom el permiso sobre el título…",
    en: "Approve the title allowance in Phantom…",
  },
  {
    match: /^Approve OK (\S+)/,
    es: "Permiso aprobado $1",
    en: "Allowance approved $1",
  },
  {
    match: /^Armando request_transfer/,
    es: "Preparando request_transfer (firma del vendedor)…",
    en: "Preparing request_transfer (seller signature)…",
  },
  {
    match: /^Firma del vendedor en Phantom/,
    es: "Firma del vendedor en Phantom…",
    en: "Seller signature in Phantom…",
  },
  {
    match: /^Listo: compartí el link/,
    es: "Listo: compartí el enlace con el comprador (válido ~1 min).",
    en: "Done: share the link with the buyer (valid ~1 min).",
  },
  {
    match: /^El link expiró/,
    es: "El enlace venció. Pedile al vendedor que pulse otra vez «Aceptar oferta».",
    en: "The link expired. Ask the seller to press «Accept offer» again.",
  },
  {
    match: /^Firma del comprador/,
    es: "Firma del comprador: liberá Lab USD al depósito en garantía…",
    en: "Buyer signature: release Lab USD into escrow…",
  },
  {
    match: /^Enviando request_transfer/,
    es: "Enviando request_transfer…",
    en: "Sending request_transfer…",
  },
  {
    match: /^assetId must be 32 bytes hex/,
    es: "El identificador del activo debe ser un bytes32 hexadecimal.",
    en: "The asset id must be a hex bytes32.",
  },
  {
    match: /^invalid date/,
    es: "Fecha inválida.",
    en: "Invalid date.",
  },
  {
    match: /^AssetNotActive/,
    es: "El lote no está activo: falta darlo de alta o está pausado o congelado.",
    en: "The lot is not active: it has not been created, or it is paused or frozen.",
  },
  {
    match: /^AssetUnknown/,
    es: "El activo no existe on-chain.",
    en: "The asset does not exist on-chain.",
  },
  {
    match: /^AssetFrozen/,
    es: "El lote está congelado.",
    en: "The lot is frozen.",
  },
  {
    match: /^CertificationExpired/,
    es: "Falta el quórum de certificación (existencia + estado registral) o está vencido.",
    en: "The certification quorum (existence + registry status) is missing or expired.",
  },
  {
    match: /^NotVerified/,
    es: "El titular destinatario no tiene una identidad vigente.",
    en: "The recipient holder has no active identity.",
  },
  {
    match: /^ZeroAmount/,
    es: "El monto debe ser mayor que 0.",
    en: "The amount must be greater than 0.",
  },
  {
    match: /^ZeroAddress/,
    es: "El activo o el titular no pueden ser cero.",
    en: "The asset or holder cannot be zero.",
  },
  {
    match: /^Unauthorized|AccessControlUnauthorizedAccount/,
    es: "La cuenta no tiene el rol requerido.",
    en: "The account lacks the required role.",
  },
  {
    match: /^InvalidSignature/,
    es: "La firma es inválida o la cuenta no tiene el rol.",
    en: "The signature is invalid or the account lacks the role.",
  },
  {
    match: /^AttestationExpired/,
    es: "La fecha de vencimiento de la certificación ya pasó.",
    en: "The certification expiry date has already passed.",
  },
  {
    match: /^DuplicateCertifier/,
    es: "Esta cuenta ya certificó este tipo; falta la firma del otro certificador.",
    en: "This account already certified this type; the other certifier must sign.",
  },
  {
    match: /^InsufficientBalance/,
    es: "Saldo insuficiente.",
    en: "Insufficient balance.",
  },
];

/** Translate a known runtime message into the active locale. */
export function localizeRuntimeMessage(message: string, locale: Locale): string {
  for (const rule of RULES) {
    const found = rule.match.exec(message);
    if (found) {
      return rule[locale].replace(/\$(\d)/g, (_, i: string) => found[Number(i)] ?? "");
    }
  }
  return message;
}

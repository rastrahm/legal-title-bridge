/**
 * Contextual help copy per screen (ES / EN). Shown in-app next to each view.
 */

import type { Locale } from "@/lib/i18n";

export type HelpScreenId =
  | "home"
  | "activos"
  | "activoDetalle"
  | "cartera"
  | "comprador"
  | "operador"
  | "verificador"
  | "puente"
  | "tour";

export interface HelpItem {
  /** Control or section name */
  title: string;
  /** What it does / how to use it */
  body: string;
}

export interface ScreenHelp {
  /** Short intro for this page */
  summary: string;
  items: HelpItem[];
}

const es: Record<HelpScreenId, ScreenHelp> = {
  home: {
    summary:
      "Punto de entrada. Resumen de la red y de la integridad del puente. No firma transacciones.",
    items: [
      {
        title: "Red",
        body: "Red configurada en la aplicación (Sepolia + Solana Devnet). Ni la red ni las direcciones de los contratos se toman de la URL.",
      },
      {
        title: "Cuadre de suministros (I2)",
        body: "Lee el circulante de Ethereum y el suministro de Solana. Verde = cuadran; rojo = divergencia.",
      },
      {
        title: "Vistas",
        body: "Atajos a Recorrido, Comprador, Explorador, Cartera y Puente. Operador y Verificador están en la barra superior.",
      },
      {
        title: "ES / EN",
        body: "Cambia el idioma de la interfaz y recuerda tu elección. El estado de la sesión se mantiene.",
      },
    ],
  },
  activos: {
    summary:
      "Listado público de activos (lotes). Solo lectura; no necesitás billetera.",
    items: [
      {
        title: "Lista de activos",
        body: "Cada fila es un lote. El nombre es legible; debajo va el identificador on-chain (bytes32).",
      },
      {
        title: "Abrir ficha",
        body: "Pulsá una fila para ver certificaciones, titulares y la cadena de asientos.",
      },
    ],
  },
  activoDetalle: {
    summary:
      "Ficha de un activo. Recalcula la cadena de hashes de los asientos en tu navegador.",
    items: [
      {
        title: "Nombre y descripción",
        body: "Metadatos de demostración del lote. Los enlaces externos solo se muestran si usan https.",
      },
      {
        title: "Certificaciones",
        body: "Existencia y estado registral, vigentes o vencidos. El contrato solo permite emitir si la certificación está vigente.",
      },
      {
        title: "Titulares",
        body: "Saldos por identificador de titular on-chain, que no necesariamente es tu dirección de MetaMask.",
      },
      {
        title: "Cadena de asientos",
        body: "Cada asiento numerado muestra su hash y sus datos. Si uno no cuadra, se indica en qué asiento se rompe la cadena.",
      },
    ],
  },
  comprador: {
    summary:
      "Ingreso de comprador sin rol de administración: Phantom → identificador de titular → verificación de identidad → Cartera o Explorador.",
    items: [
      {
        title: "Conectar Phantom",
        body: "Tu entrada al sistema. No hay usuario ni contraseña, ni un rol especial de comprador.",
      },
      {
        title: "Identificador de titular",
        body: "Tu clave pública de Solana se usa tal cual como identificador de titular en Ethereum. Copialo o mandáselo al verificador.",
      },
      {
        title: "Estado de verificación",
        body: "Lectura on-chain de IdentityRegistry. Sin identidad vigente, las compras de títulos que la exigen fallan.",
      },
      {
        title: "Confirmar ingreso",
        body: "Marca esta sesión como lista para comprar; no escribe roles en el contrato.",
      },
      {
        title: "Cartera / Activos",
        body: "Después podés explorar lotes y usar Comprar en Cartera.",
      },
    ],
  },
  cartera: {
    summary:
      "Vender publica y acepta; Comprar deja una oferta; en la pantalla Firmar el comprador libera Lab USD al depósito en garantía, incluso desde otra PC.",
    items: [
      {
        title: "Vender / Comprar",
        body: "Dos espacios de Cartera. La cuenta de Phantom conectada define si sos vendedor o comprador.",
      },
      {
        title: "Publicar (vendedor)",
        body: "La publicación queda en esta sesión del navegador. Para cerrar la venta, el vendedor necesita saldo del título on-chain.",
      },
      {
        title: "Comprar (comprador)",
        body: "Solo deja una oferta pendiente. Todavía no se mueve Lab USD.",
      },
      {
        title: "Aceptar oferta (vendedor)",
        body: "Phantom pide el permiso sobre el título y la firma del vendedor. Luego copiá el enlace para el comprador (~1 min).",
      },
      {
        title: "Firmar (comprador)",
        body: "El comprador abre el enlace en su PC, conecta su Phantom y firma: ahí el pago entra al depósito en garantía.",
      },
      {
        title: "Lab USD",
        body: "Token de pago de laboratorio, distinto del token del título.",
      },
    ],
  },
  operador: {
    summary:
      "Consola privilegiada con MetaMask. Cada acción exige el rol on-chain correspondiente.",
    items: [
      {
        title: "Conectar MetaMask",
        body: "Usá la cuenta emisora, operadora, guardiana o judicial según la acción. La red tiene que ser la configurada.",
      },
      {
        title: "Identificador del activo / Monto / Destinatario",
        body: "Formulario para armar la emisión. El destinatario es un identificador de titular bytes32, no una dirección de Ethereum.",
      },
      {
        title: "Emitir",
        body: "Prepara la emisión on-chain con la cuenta emisora y abre el panel de confirmación con los datos reales de la transacción.",
      },
      {
        title: "Confirmar transacción",
        body: "Muestra lo que vas a firmar, decodificado de la propia transacción. Antes de MetaMask se simula la operación.",
      },
      {
        title: "Pausar",
        body: "Acción de guardián para frenar operaciones sensibles si hay un incidente.",
      },
      {
        title: "Orden judicial",
        body: "Transferencia forzada respaldada por el hash de una resolución judicial.",
      },
      {
        title: "Reconciliar suministros",
        body: "Corrige una divergencia entre Ethereum y Solana, por ejemplo cuando una aprobación llega después de que Solana ya reembolsó.",
      },
    ],
  },
  verificador: {
    summary:
      "Firma EIP-712 de identidad y de certificaciones. Requiere MetaMask con una cuenta verificadora o certificadora.",
    items: [
      {
        title: "Conectar MetaMask",
        body: "Cuenta con rol de verificador para identidades; cuenta emisora u operadora para completar el quórum de certificación.",
      },
      {
        title: "Titular",
        body: "Identificador on-chain bytes32 de quien queda verificado.",
      },
      {
        title: "País / Tipo / Fecha",
        body: "Campos legibles. La vista previa muestra el código ISO numérico y la fecha de vencimiento en formato Unix.",
      },
      {
        title: "Firmar identidad",
        body: "Firma los datos con EIP-712 y los registra en IdentityRegistry. Si faltan campos, el botón queda bloqueado.",
      },
      {
        title: "Activo / Tipo de certificación",
        body: "Identificador del activo y tipo de certificación (existencia o estado registral) para AttestationRegistry.",
      },
      {
        title: "Firmar certificación",
        body: "Aporta una firma al quórum del activo. Suele hacer falta más de una cuenta.",
      },
    ],
  },
  puente: {
    summary:
      "Monitor del puente. Separá siempre lo leído de la cadena de lo informado por el relayer.",
    items: [
      {
        title: "Leído de la cadena",
        body: "Suministros de Ethereum y Solana y su cuadre (I2), leídos directamente de Sepolia y Devnet.",
      },
      {
        title: "Informado por el relayer",
        body: "Estado publicado por el relayer, con la hora de su lectura. Es informativo y no reemplaza la lectura de la cadena.",
      },
      {
        title: "Mensajes",
        body: "Estados del ciclo (visto, firmado, entregado…). Sirve para seguir emisiones y compraventas en curso.",
      },
      {
        title: "Relayer no disponible",
        body: "Si falla la consulta, reintentá luego. La cadena sigue siendo la fuente de verdad.",
      },
      {
        title: "Historial del lote",
        body: "Operaciones del lote y mensajes del puente: tipo, dirección, estado, quórum y hash. El relayer informa; la cadena manda. Los rechazos van en rojo.",
      },
    ],
  },
  tour: {
    summary:
      "Recorrido de visitante en 8 pasos. La explicación queda fija; no hace falta billetera.",
    items: [
      {
        title: "Explicación fija",
        body: "Cada paso muestra qué ocurre, qué tiene que verse y la evidencia on-chain. El texto no se cierra.",
      },
      {
        title: "Cuadre de suministros (I2)",
        body: "En Sepolia + Solana Devnet se lee de las dos cadenas. Si no cuadran, el paso 5 queda en rojo.",
      },
      {
        title: "Historial del lote",
        body: "Operaciones del lote en orden cronológico. Cada paso selecciona la fila relacionada. Si el relayer no informa mensajes, se muestra evidencia histórica.",
      },
      {
        title: "Laboratorio",
        body: "El paso 8 enlaza Operador, Verificador, Comprador, Cartera y Puente.",
      },
    ],
  },
};

const en: Record<HelpScreenId, ScreenHelp> = {
  home: {
    summary:
      "Entry point. Network and bridge integrity snapshot. Does not sign transactions.",
    items: [
      {
        title: "Network",
        body: "App-configured network (Sepolia + Solana Devnet). Neither the network nor contract addresses are taken from the URL.",
      },
      {
        title: "Supply reconciliation (I2)",
        body: "Reads Ethereum circulating supply and Solana mint supply. Green = match; red = divergence.",
      },
      {
        title: "Views",
        body: "Shortcuts to Tour, Buyer, Explorer, Wallet, and Bridge. Operator and Verifier are in the top nav.",
      },
      {
        title: "ES / EN",
        body: "Switches the UI language and remembers your choice without dropping session state.",
      },
    ],
  },
  activos: {
    summary:
      "Public asset list (lots). Read-only; no wallet required.",
    items: [
      {
        title: "Asset list",
        body: "Each row is a lot. Human name on top; on-chain asset id (bytes32) underneath.",
      },
      {
        title: "Open detail",
        body: "Click a row for certifications, holders, and the ledger hash chain.",
      },
    ],
  },
  activoDetalle: {
    summary:
      "Single-asset sheet. Recomputes the ledger hash chain in your browser.",
    items: [
      {
        title: "Name and description",
        body: "Demo lot metadata. External links are shown only when they use https.",
      },
      {
        title: "Certifications",
        body: "Existence and registry status, active or expired. The contract only allows issuance while certification is active.",
      },
      {
        title: "Holders",
        body: "Balances by on-chain holder id — not necessarily your MetaMask address.",
      },
      {
        title: "Ledger entries",
        body: "Each numbered entry shows its hash and data. If one mismatches, the UI shows which entry broke the chain.",
      },
    ],
  },
  comprador: {
    summary:
      "Buyer onboarding without an admin role: Phantom → holder id → identity verification → Wallet or Explorer.",
    items: [
      {
        title: "Connect Phantom",
        body: "Your entry to the system. No username or password and no special buyer role.",
      },
      {
        title: "Holder",
        body: "Your Solana public key is used as-is as your holder id on Ethereum. Copy it or send it to the verifier.",
      },
      {
        title: "Verification status",
        body: "On-chain read from IdentityRegistry. Without an active identity, purchases of titles that require it fail.",
      },
      {
        title: "Confirm entry",
        body: "Marks this session as buyer-ready; does not grant contract roles.",
      },
      {
        title: "Wallet / Assets",
        body: "Then browse lots and use Buy on the Wallet page.",
      },
    ],
  },
  cartera: {
    summary:
      "Sell publishes and accepts; Buy places an offer; the Sign screen is where the buyer escrows Lab USD, even from another PC.",
    items: [
      {
        title: "Sell / Buy",
        body: "Two Wallet workspaces. The connected Phantom account decides whether you are the seller or the buyer.",
      },
      {
        title: "Publish (seller)",
        body: "The listing stays in this browser session. To close the sale, the seller needs an on-chain title balance.",
      },
      {
        title: "Buy (buyer)",
        body: "Only creates a pending offer. Lab USD does not move yet.",
      },
      {
        title: "Accept offer (seller)",
        body: "Phantom asks for the title allowance and the seller signature. Then copy the buyer link (~1 min).",
      },
      {
        title: "Sign screen (buyer)",
        body: "The buyer opens the link on their PC, connects their Phantom, and signs the payment into escrow.",
      },
      {
        title: "Lab USD",
        body: "Lab payment token, separate from the title token.",
      },
    ],
  },
  operador: {
    summary:
      "Privileged console via MetaMask. Each action needs the matching on-chain role.",
    items: [
      {
        title: "Connect MetaMask",
        body: "Use the issuer, operator, guardian, or court account as needed. The network must match the configured one.",
      },
      {
        title: "Asset id / Amount / Recipient",
        body: "Issue form fields. Recipient is a holder bytes32, not a bare Ethereum address.",
      },
      {
        title: "Issue",
        body: "Prepares the on-chain issuance with the issuer account and opens a confirmation panel with the actual transaction data.",
      },
      {
        title: "Confirm transaction",
        body: "Shows what you will sign, decoded from the transaction itself. The operation is simulated before MetaMask.",
      },
      {
        title: "Pause",
        body: "Guardian action to halt sensitive operations during an incident.",
      },
      {
        title: "Court order",
        body: "Forced transfer anchored to the hash of a court resolution.",
      },
      {
        title: "Reconcile supplies",
        body: "Fixes a divergence between Ethereum and Solana, for example when an approval arrives after Solana already refunded.",
      },
    ],
  },
  verificador: {
    summary:
      "EIP-712 identity and attestation signing. Requires MetaMask with a verifier or certifier account.",
    items: [
      {
        title: "Connect MetaMask",
        body: "Verifier role for identity; issuer or operator account to complete the certification quorum.",
      },
      {
        title: "Holder",
        body: "On-chain bytes32 id that becomes verified.",
      },
      {
        title: "Country / Type / Date",
        body: "Human fields. Preview shows the numeric ISO country code and the Unix expiry.",
      },
      {
        title: "Sign identity",
        body: "Signs the data with EIP-712 and records it on IdentityRegistry. Incomplete fields disable the button.",
      },
      {
        title: "Asset / Certification type",
        body: "Asset id and certification type (existence or registry status) for AttestationRegistry.",
      },
      {
        title: "Sign attestation",
        body: "Adds one quorum signature for the asset. Often needs more than one account.",
      },
    ],
  },
  puente: {
    summary:
      "Bridge monitor. Always separate what is read from the chain from what the relayer reports.",
    items: [
      {
        title: "Read from chain",
        body: "Ethereum and Solana supplies and their reconciliation (I2), read directly from Sepolia and Devnet.",
      },
      {
        title: "Reported by the relayer",
        body: "Status published by the relayer, with the time of its reading. Informational only; it does not replace the chain read.",
      },
      {
        title: "Messages",
        body: "Lifecycle statuses (seen, signed, delivered…). Track issuances and trades in flight.",
      },
      {
        title: "Relayer unavailable",
        body: "If the query fails, retry later. The chain remains the source of truth.",
      },
      {
        title: "Lot history",
        body: "Lot operations and bridge messages: type, direction, status, quorum, and hash. The relayer reports; the chain is truth. Rejections are red.",
      },
    ],
  },
  tour: {
    summary:
      "Eight-step visitor walkthrough. The explanation stays pinned; no wallet required.",
    items: [
      {
        title: "Pinned explanation",
        body: "Each step shows what is happening, what you should see, and the on-chain evidence. The copy does not collapse.",
      },
      {
        title: "Supply reconciliation (I2)",
        body: "On Sepolia + Solana Devnet both chains are read. If supplies diverge, step 5 stays red.",
      },
      {
        title: "Lot history",
        body: "Lot operations in chronological order. Each step selects the related row. Historical evidence is shown when the relayer reports no messages.",
      },
      {
        title: "Lab",
        body: "Step 8 links to Operator, Verifier, Buyer, Wallet, and Bridge.",
      },
    ],
  },
};

const byLocale: Record<Locale, Record<HelpScreenId, ScreenHelp>> = { es, en };

/** Returns localized help for a screen. */
export function getScreenHelp(
  screen: HelpScreenId,
  locale: Locale,
): ScreenHelp {
  return byLocale[locale][screen];
}

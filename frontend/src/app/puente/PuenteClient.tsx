"use client";

import { useEffect, useMemo, useState } from "react";

import { ContextualHelp } from "@/components/ContextualHelp";
import { NetworkPanel } from "@/components/NetworkPanel";
import { useApp } from "@/components/Providers";
import { useLiveBridgeI2 } from "@/hooks/useLiveBridgeI2";
import { buildNetworkRows, messageStatusLabel } from "@/lib/bridge-messages";
import {
  fetchRelayerMessages,
  fetchRelayerStatus,
  type RelayerMessage,
  type RelayerStatus,
} from "@/lib/relayer-client";
import { resolveRelayerBaseUrl } from "@/lib/relayer-url";
import { t } from "@/lib/i18n";
import { formatEvidenceTime } from "@/lib/tour/evidence";
import { isE2eLab } from "@/lib/wallets/env";

export interface PuenteClientProps {
  e2eFakeRelayer?: boolean;
}

/**
 * Bridge monitor client — optional fake relayer payload via prop (W6).
 */
export function PuenteClient({ e2eFakeRelayer = false }: PuenteClientProps) {
  const { locale, demo } = useApp();
  const dict = t(locale);
  const e2e = isE2eLab();
  const i2 = useLiveBridgeI2();

  const [relayer, setRelayer] = useState<RelayerStatus | null>(() =>
    e2eFakeRelayer
      ? {
          informedI2: true,
          i2Ok: false,
          ethCirculating: "999",
          solIssued: "1",
          messageCount: 99,
        }
      : null,
  );
  const [relayerError, setRelayerError] = useState<string | null>(null);
  const [relayerMessages, setRelayerMessages] = useState<RelayerMessage[] | null>(
    null,
  );

  useEffect(() => {
    if (e2eFakeRelayer) return;
    const base = resolveRelayerBaseUrl();
    if (!base) return;
    void fetchRelayerStatus({ baseUrl: base })
      .then(setRelayer)
      .catch((e: unknown) =>
        setRelayerError(e instanceof Error ? e.message : String(e)),
      );
    void fetchRelayerMessages({ baseUrl: base })
      .then(setRelayerMessages)
      .catch(() => setRelayerMessages([]));
  }, [e2eFakeRelayer]);

  const rows = useMemo(
    () =>
      buildNetworkRows({
        e2eLab: e2e,
        demoMessages: demo.messages,
        relayerMessages,
        locale,
      }),
    [demo.messages, e2e, locale, relayerMessages],
  );

  const i2Class = !i2.suppliesReady
    ? "text-slate-400"
    : i2.i2Ok
      ? "text-emerald-300"
      : "text-rose-300";

  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 space-y-8 px-6 py-10">
      <h1 className="text-3xl font-bold">{dict.navBridge}</h1>
      <ContextualHelp screen="puente" />

      <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          {dict.chainTruth}
        </h2>
        {i2.liveErr ? (
          <p className="mt-2 text-sm text-amber-300" role="status">
            {dict.i2ReadFailed}
          </p>
        ) : null}
        <p
          className={`mt-2 text-lg ${i2Class}`}
          data-testid="chain-i2"
        >
          {i2.suppliesReady
            ? `Eth ${i2.ethCirculating} / Sol ${i2.solIssued} — ${i2.i2Ok ? dict.i2Ok : dict.i2Bad}`
            : dict.tourI2Loading}
        </p>
      </section>

      <section className="rounded-xl border border-dashed border-slate-700 bg-slate-950/40 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-200/80">
          {dict.relayerInformed}
        </h2>
        {relayer?.informedI2 ? (
          <div data-testid="relayer-status" className="mt-2 space-y-1 text-sm text-slate-300">
            <p>
              {dict.relayerInformedI2}:{" "}
              {relayer.i2Ok ? dict.relayerMatch : dict.relayerMismatch}.
            </p>
            <p className="break-words">
              {dict.relayerEth}: {relayer.ethCirculating} · {dict.relayerSol}:{" "}
              {relayer.solIssued}
            </p>
            {relayer.readAt ? (
              <p className="text-xs text-slate-400">
                {dict.relayerReadAt}: {formatEvidenceTime(relayer.readAt)}
              </p>
            ) : null}
            <p className="text-xs text-slate-400">
              {dict.relayerMessages}: {relayer.messageCount}
            </p>
          </div>
        ) : relayer ? (
          <div data-testid="relayer-status" className="mt-2 space-y-1 text-sm text-slate-300">
            <p>{dict.relayerNoI2}</p>
            <p className="text-xs text-slate-400">
              {dict.relayerMessages}: {relayer.messageCount}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500" data-testid="relayer-status">
            {relayerError ? dict.relayerDown : dict.relayerChecking}
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">{dict.messages}</h2>
        {e2e ? (
          <ul className="space-y-2 text-sm">
            {demo.messages.map((m) => (
              <li
                key={m.messageId}
                className="min-w-0 break-all rounded border border-slate-800 px-3 py-2 font-mono text-xs"
                data-testid={`msg-${m.status}`}
              >
                [{messageStatusLabel(dict, m.status)}] {m.messageId}
              </li>
            ))}
          </ul>
        ) : relayerMessages && relayerMessages.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {relayerMessages.map((m, index) => (
              <li
                key={`${m.messageId ?? "relayer"}:${index}`}
                className="min-w-0 break-all rounded border border-slate-800 px-3 py-2 font-mono text-xs"
              >
                [{messageStatusLabel(dict, m.status ?? "seen")}] {m.messageId ?? ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400" data-testid="bridge-messages-historical">
            {dict.bridgeMessagesHistorical}
          </p>
        )}
      </section>

      <NetworkPanel
        rows={rows}
        defaultSelected={rows.find((r) => r.direction !== null)?.key ?? null}
      />
    </main>
  );
}

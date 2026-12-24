"use client";

import { useEffect, useMemo, useState } from "react";

import { ContextualHelp } from "@/components/ContextualHelp";
import { NetworkPanel } from "@/components/NetworkPanel";
import { useApp } from "@/components/Providers";
import { useLiveBridgeI2 } from "@/hooks/useLiveBridgeI2";
import { buildNetworkRows } from "@/lib/bridge-messages";
import {
  fetchRelayerMessages,
  fetchRelayerStatus,
  type RelayerMessage,
  type RelayerStatus,
} from "@/lib/relayer-client";
import { resolveRelayerBaseUrl } from "@/lib/relayer-url";
import { t } from "@/lib/i18n";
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
      }),
    [demo.messages, e2e, relayerMessages],
  );

  const i2Class = !i2.suppliesReady
    ? "text-slate-400"
    : i2.i2Ok
      ? "text-emerald-300"
      : "text-rose-300";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-6 py-10">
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
          <p data-testid="relayer-status" className="mt-2 text-sm text-slate-300">
            {dict.relayerInformedI2}={String(relayer.i2Ok)} eth=
            {relayer.ethCirculating} sol={relayer.solIssued} msgs=
            {relayer.messageCount}
          </p>
        ) : relayer ? (
          <p data-testid="relayer-status" className="mt-2 text-sm text-slate-300">
            {dict.relayerNoI2} msgs={relayer.messageCount}
          </p>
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
                className="rounded border border-slate-800 px-3 py-2 font-mono text-xs"
                data-testid={`msg-${m.status}`}
              >
                [{m.status}] {m.messageId}
              </li>
            ))}
          </ul>
        ) : relayerMessages && relayerMessages.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {relayerMessages.map((m, index) => (
              <li
                key={m.messageId ?? `relayer:${index}`}
                className="rounded border border-slate-800 px-3 py-2 font-mono text-xs"
              >
                [{m.status ?? "seen"}] {m.messageId ?? `relayer:${index}`}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400" data-testid="bridge-messages-historical">
            {dict.bridgeMessagesHistorical}
          </p>
        )}
      </section>

      <NetworkPanel rows={rows} />
    </main>
  );
}

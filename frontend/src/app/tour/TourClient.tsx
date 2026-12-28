"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { NetworkPanel } from "@/components/NetworkPanel";
import { TourExplain } from "@/components/TourExplain";
import { useApp } from "@/components/Providers";
import { useLiveBridgeI2 } from "@/hooks/useLiveBridgeI2";
import { buildNetworkRows, selectedRowForStep } from "@/lib/bridge-messages";
import { t } from "@/lib/i18n";
import { fetchRelayerMessages, type RelayerMessage } from "@/lib/relayer-client";
import { resolveRelayerBaseUrl } from "@/lib/relayer-url";
import { TOUR_ASSET_ID } from "@/lib/tour/evidence";
import type { TourStepId } from "@/lib/tour/steps";
import { isE2eLab } from "@/lib/wallets/env";

export interface TourClientProps {
  step: TourStepId;
}

/**
 * Visitor tour body: pinned copy, live-or-demo facts, Network message panel.
 */
export function TourClient({ step }: TourClientProps) {
  const { locale, demo } = useApp();
  const dict = t(locale);
  const e2e = isE2eLab();
  const i2View = useLiveBridgeI2();

  const [relayerMessages, setRelayerMessages] = useState<RelayerMessage[] | null>(
    null,
  );

  useEffect(() => {
    if (e2e) return;
    const base = resolveRelayerBaseUrl();
    if (!base) return;
    let cancelled = false;
    void fetchRelayerMessages({ baseUrl: base })
      .then((messages) => {
        if (!cancelled) setRelayerMessages(messages);
      })
      .catch(() => {
        if (!cancelled) setRelayerMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [e2e]);

  const suppliesReady = i2View.suppliesReady;
  const ethCirculating = i2View.ethCirculating;
  const solIssued = i2View.solIssued;
  const i2 = i2View.i2Ok;
  const liveErr = i2View.liveErr;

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

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
      <p className="text-sm text-amber-200/90" data-testid="tour-lab-notice">
        {dict.labNotice}
      </p>
      <h1 className="text-3xl font-bold">{dict.tourTitle}</h1>
      <TourExplain step={step} />

      {step === 1 ? (
        <section className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-sm text-slate-400">{dict.tourDemoLot}</p>
          <p className="mt-1 text-lg font-semibold text-slate-100">
            {dict.demoLotName}
          </p>
          <p className="mt-1 min-w-0 break-all font-mono text-xs text-slate-200">
            {TOUR_ASSET_ID}
          </p>
          <Link
            className="mt-3 inline-block text-cyan-300 hover:underline"
            href={`/activos/${TOUR_ASSET_ID}`}
          >
            {dict.navExplorer}
          </Link>
        </section>
      ) : null}

      {step === 5 ? (
        <section className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            {dict.chainTruth}
          </h2>
          {liveErr ? (
            <p className="mt-2 text-sm text-amber-300" role="status">
              {dict.i2ReadFailed}
            </p>
          ) : null}
          <p
            className={`mt-2 text-lg ${
              !suppliesReady
                ? "text-slate-400"
                : i2
                  ? "text-emerald-300"
                  : "text-rose-300"
            }`}
            data-testid="tour-i2"
          >
            {suppliesReady
              ? `Eth ${ethCirculating} / Sol ${solIssued} — ${i2 ? dict.i2Ok : dict.i2Bad}`
              : dict.tourI2Loading}
          </p>
        </section>
      ) : null}

      {step === 8 ? (
        <section className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-slate-300">{dict.tourLabEntry}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <Link className="text-cyan-300 hover:underline" href="/operador">
              {dict.navOperator}
            </Link>
            <Link className="text-cyan-300 hover:underline" href="/verificador">
              {dict.navVerifier}
            </Link>
            <Link className="text-cyan-300 hover:underline" href="/comprador">
              {dict.navBuyer}
            </Link>
            <Link className="text-cyan-300 hover:underline" href="/cartera">
              {dict.navWallet}
            </Link>
            <Link className="text-cyan-300 hover:underline" href="/puente">
              {dict.navBridge}
            </Link>
          </div>
        </section>
      ) : null}

      <NetworkPanel rows={rows} defaultSelected={selectedRowForStep(rows, step)} />
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { NetworkPanel } from "@/components/NetworkPanel";
import { TourExplain } from "@/components/TourExplain";
import { useApp } from "@/components/Providers";
import { buildNetworkRows } from "@/lib/bridge-messages";
import { checkI2 } from "@/lib/bridge-status";
import { getActiveNetwork } from "@/lib/config/network";
import { t } from "@/lib/i18n";
import { fetchRelayerMessages, type RelayerMessage } from "@/lib/relayer-client";
import { resolveRelayerBaseUrl } from "@/lib/relayer-url";
import { TOUR_ASSET_ID } from "@/lib/tour/evidence";
import { readLiveBridgeI2, type LiveBridgeI2 } from "@/lib/tour/live-i2";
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
  const network = getActiveNetwork();
  const e2e = isE2eLab();
  const liveNet = !e2e && network.networkId === "sepolia-devnet";

  const [live, setLive] = useState<LiveBridgeI2 | null>(null);
  const [liveErr, setLiveErr] = useState<string | null>(null);
  const [relayerMessages, setRelayerMessages] = useState<RelayerMessage[] | null>(
    null,
  );

  useEffect(() => {
    if (!liveNet) return;
    let cancelled = false;
    void readLiveBridgeI2()
      .then((value) => {
        if (!cancelled) {
          setLive(value);
          setLiveErr(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLive(null);
          setLiveErr(err instanceof Error ? err.message : String(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [liveNet]);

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

  const suppliesReady = !liveNet || live != null;
  const ethCirculating = liveNet
    ? (live?.ethCirculating ?? "—")
    : demo.ethCirculating;
  const solIssued = liveNet ? (live?.solIssued ?? "—") : demo.solIssued;
  const i2 =
    suppliesReady && liveNet
      ? checkI2({
          ethCirculating: BigInt(ethCirculating),
          solIssued: BigInt(solIssued),
        })
      : suppliesReady
        ? checkI2({
            ethCirculating: BigInt(demo.ethCirculating),
            solIssued: BigInt(demo.solIssued),
          })
        : false;

  const rows = useMemo(
    () =>
      buildNetworkRows({
        e2eLab: e2e,
        demoMessages: demo.messages,
        relayerMessages,
      }),
    [demo.messages, e2e, relayerMessages],
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
      <p className="text-sm text-amber-200/90" data-testid="tour-lab-notice">
        {dict.labNotice}
      </p>
      <h1 className="text-3xl font-bold">{dict.tourTitle}</h1>
      <TourExplain step={step} />

      {step === 1 ? (
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-sm text-slate-400">{dict.fieldAssetId}</p>
          <p className="mt-1 font-mono text-xs text-slate-200">{TOUR_ASSET_ID}</p>
          <Link
            className="mt-3 inline-block text-cyan-300 hover:underline"
            href={`/activos/${TOUR_ASSET_ID}`}
          >
            {dict.navExplorer}
          </Link>
        </section>
      ) : null}

      {step === 5 ? (
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            {dict.chainTruth}
          </h2>
          {liveErr ? (
            <p className="mt-2 text-sm text-amber-300" role="status">
              {liveErr}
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
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-slate-300">{dict.tourLabEntry}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <Link className="text-cyan-300 hover:underline" href="/operador">
              {dict.navOperator}
            </Link>
            <Link className="text-cyan-300 hover:underline" href="/verificador">
              {dict.navVerifier}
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

      <NetworkPanel rows={rows} />
    </main>
  );
}

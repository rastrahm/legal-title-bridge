"use client";

/**
 * Shared live I2 snapshot for Home, Bridge, and the visitor tour.
 * E2E / local keep the demo store. Never paint a fake green on testnet.
 */

import { useEffect, useState } from "react";

import { useApp } from "@/components/Providers";
import { checkI2 } from "@/lib/bridge-status";
import { getActiveNetwork } from "@/lib/config/network";
import { readLiveBridgeI2, type LiveBridgeI2 } from "@/lib/tour/live-i2";
import { isE2eLab } from "@/lib/wallets/env";

export interface LiveBridgeI2View {
  liveNet: boolean;
  live: LiveBridgeI2 | null;
  liveErr: string | null;
  suppliesReady: boolean;
  ethCirculating: string;
  solIssued: string;
  i2Ok: boolean;
}

/**
 * Read Ethereum circulating + Solana mint supply on Sepolia+Devnet.
 */
export function useLiveBridgeI2(): LiveBridgeI2View {
  const { demo } = useApp();
  const e2e = isE2eLab();
  const liveNet = !e2e && getActiveNetwork().networkId === "sepolia-devnet";

  const [live, setLive] = useState<LiveBridgeI2 | null>(null);
  const [liveErr, setLiveErr] = useState<string | null>(null);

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

  const suppliesReady = !liveNet || live != null;
  const ethCirculating = liveNet
    ? (live?.ethCirculating ?? "—")
    : demo.ethCirculating;
  const solIssued = liveNet ? (live?.solIssued ?? "—") : demo.solIssued;

  let i2Ok = false;
  if (suppliesReady && liveNet && live) {
    i2Ok = checkI2({
      ethCirculating: BigInt(live.ethCirculating),
      solIssued: BigInt(live.solIssued),
    });
  } else if (suppliesReady && !liveNet) {
    i2Ok = checkI2({
      ethCirculating: BigInt(demo.ethCirculating),
      solIssued: BigInt(demo.solIssued),
    });
  }

  return {
    liveNet,
    live,
    liveErr,
    suppliesReady,
    ethCirculating,
    solIssued,
    i2Ok,
  };
}

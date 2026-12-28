"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { ContextualHelp } from "@/components/ContextualHelp";
import { useApp } from "@/components/Providers";
import { resolveAddresses } from "@/lib/addresses";
import { listCreatedAssetIds } from "@/lib/contracts/registry-read";
import { DEMO_ASSET_ID } from "@/lib/demo/store";
import { isE2eLab } from "@/lib/wallets/env";
import { t } from "@/lib/i18n";

interface ListedAsset {
  assetId: string;
  name: string;
  source: "demo" | "onchain";
}

/**
 * Explorer index — demo assets + on-chain AssetCreated (recent window).
 */
export default function ActivosIndexPage() {
  const { locale, demo } = useApp();
  const dict = t(locale);
  const addresses = resolveAddresses();
  const [onChainIds, setOnChainIds] = useState<string[]>([]);
  const [rpcErr, setRpcErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(!isE2eLab());

  useEffect(() => {
    if (isE2eLab()) return;
    let cancelled = false;
    void (async () => {
      try {
        const ids = await listCreatedAssetIds(addresses.titleRegistry);
        if (!cancelled) {
          setOnChainIds(ids);
          setRpcErr(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setRpcErr(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [addresses.titleRegistry]);

  const byId = new Map<string, ListedAsset>();
  for (const a of Object.values(demo.assets)) {
    const id = a.assetId.toLowerCase();
    byId.set(id, {
      assetId: id,
      name:
        id === DEMO_ASSET_ID.toLowerCase()
          ? dict.demoLotName
          : a.name.startsWith("Lote 0x")
            ? `${dict.lotFallback} ${id.slice(0, 10)}…`
            : a.name,
      source: "demo",
    });
  }
  for (const id of onChainIds) {
    const key = id.toLowerCase();
    if (!byId.has(key)) {
      byId.set(key, {
        assetId: key,
        name: `${dict.lotFallback} ${key.slice(0, 10)}…`,
        source: "onchain",
      });
    }
  }
  const assets = [...byId.values()];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <h1 className="text-3xl font-bold">{dict.navExplorer}</h1>
      <div className="mt-4">
        <ContextualHelp screen="activos" />
      </div>
      {loading ? (
        <p className="mt-6 text-sm text-slate-400">{dict.explorerLoading}</p>
      ) : null}
      {rpcErr ? (
        <p className="mt-4 text-sm text-amber-300" role="status">
          {dict.rpcExplorerFailed}
        </p>
      ) : null}
      <ul className="mt-8 space-y-3" data-testid="activos-list">
        {assets.map((a) => (
          <li key={a.assetId} className="min-w-0">
            <Link
              className="block min-w-0 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 hover:border-cyan-700"
              href={`/activos/${a.assetId}`}
            >
              <span className="flex min-w-0 flex-wrap items-center gap-3">
                <span className="min-w-0 break-words font-medium text-slate-50">
                  {a.name}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[0.7rem] font-medium uppercase tracking-wide ${
                    a.source === "onchain"
                      ? "border-cyan-800 text-cyan-300"
                      : "border-slate-700 text-slate-400"
                  }`}
                  data-testid="asset-source"
                >
                  {a.source === "onchain" ? dict.sourceOnchain : dict.sourceDemo}
                </span>
              </span>
              <span className="mt-1 block min-w-0 break-all font-mono text-xs text-slate-500">
                {a.assetId}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {assets.length === 0 && !loading ? (
        <p className="mt-8 text-sm text-slate-400">{dict.explorerEmpty}</p>
      ) : null}
    </main>
  );
}

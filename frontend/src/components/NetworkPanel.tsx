"use client";

import { useState } from "react";

import { useApp } from "@/components/Providers";
import {
  shortenMessageId,
  type NetworkPanelRow,
} from "@/lib/bridge-messages";
import { t } from "@/lib/i18n";
import { sanitizeHttpsUrl } from "@/lib/links";

export interface NetworkPanelProps {
  rows: NetworkPanelRow[];
}

/**
 * DevTools-like bridge message table. Relayer rows are labeled as informed, not truth.
 */
export function NetworkPanel({ rows }: NetworkPanelProps) {
  const { locale } = useApp();
  const dict = t(locale);
  const [selected, setSelected] = useState<string | null>(rows[0]?.key ?? null);
  const active = rows.find((r) => r.key === selected) ?? null;

  return (
    <section
      className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70"
      data-testid="network-panel"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-200">
          {dict.networkTitle}
        </h2>
        <p className="text-xs text-slate-500">{dict.networkClickHint}</p>
      </header>
      {rows.length === 0 ? (
        <p className="px-4 py-6 text-sm text-slate-500">{dict.networkEmpty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400">
              <tr>
                <th className="px-3 py-2 font-medium">{dict.networkColN}</th>
                <th className="px-3 py-2 font-medium">{dict.networkColType}</th>
                <th className="px-3 py-2 font-medium">{dict.networkColDir}</th>
                <th className="px-3 py-2 font-medium">{dict.networkColStatus}</th>
                <th className="px-3 py-2 font-medium">{dict.networkColQuorum}</th>
                <th className="px-3 py-2 font-medium">{dict.networkColHash}</th>
                <th className="px-3 py-2 font-medium">{dict.networkColTime}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const href = row.href ? sanitizeHttpsUrl(row.href) : null;
                const rejected = row.rejected;
                return (
                  <tr
                    key={row.key}
                    className={`cursor-pointer border-t border-slate-800 ${
                      rejected
                        ? "bg-rose-950/40 text-rose-100"
                        : selected === row.key
                          ? "bg-slate-800/80"
                          : "hover:bg-slate-900"
                    }`}
                    data-testid={`msg-${row.status}`}
                    onClick={() => setSelected(row.key)}
                  >
                    <td className="px-3 py-2 font-mono">{index + 1}</td>
                    <td className="px-3 py-2 font-mono">{row.msgType}</td>
                    <td className="px-3 py-2">
                      {row.direction === "sol_to_eth"
                        ? dict.dirSolToEth
                        : dict.dirEthToSol}
                    </td>
                    <td className="px-3 py-2">
                      {rejected ? dict.networkRejected : row.status}
                    </td>
                    <td className="px-3 py-2 font-mono">{row.quorum}</td>
                    <td className="px-3 py-2 font-mono">
                      {href ? (
                        <a
                          className="text-cyan-300 hover:underline"
                          href={href}
                          rel="noreferrer"
                          target="_blank"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {shortenMessageId(row.hash)}
                        </a>
                      ) : (
                        shortenMessageId(row.hash)
                      )}
                    </td>
                    <td className="px-3 py-2 text-slate-400">{row.timeLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {active ? (
        <div className="space-y-1 border-t border-slate-800 px-4 py-3 text-xs text-slate-300">
          <p className="font-semibold text-slate-100">{dict.networkDetailTitle}</p>
          <p className="font-mono">{active.messageId}</p>
          <p className="break-all font-mono">{active.hash}</p>
          <p>{active.detail}</p>
          <p className="text-slate-500">
            {active.source === "relayer"
              ? dict.networkSourceRelayer
              : active.source === "demo"
                ? dict.networkSourceDemo
                : dict.networkSourceEvidence}
          </p>
        </div>
      ) : null}
    </section>
  );
}

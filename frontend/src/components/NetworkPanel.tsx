"use client";

import { useState } from "react";

import { useApp } from "@/components/Providers";
import {
  messageStatusLabel,
  messageTypeLabel,
  shortenMessageId,
  type NetworkPanelRow,
} from "@/lib/bridge-messages";
import { t } from "@/lib/i18n";
import { sanitizeHttpsUrl } from "@/lib/links";

export interface NetworkPanelProps {
  rows: NetworkPanelRow[];
  /** Row key preselected until the visitor picks another one. */
  defaultSelected?: string | null;
}

/**
 * DevTools-like bridge message table. Relayer rows are labeled as reported, not truth.
 */
export function NetworkPanel({ rows, defaultSelected = null }: NetworkPanelProps) {
  const { locale } = useApp();
  const dict = t(locale);
  const [picked, setPicked] = useState<{
    base: string | null;
    key: string;
  } | null>(null);
  const selected =
    picked && picked.base === defaultSelected
      ? picked.key
      : (defaultSelected ?? rows[0]?.key ?? null);
  const active = rows.find((r) => r.key === selected) ?? null;

  return (
    <section
      className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70"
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
        <div className="max-w-full overflow-x-auto">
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
                const isActive = selected === row.key;
                const hash = row.hash ? shortenMessageId(row.hash) : dict.networkNoValue;
                return (
                  <tr
                    key={row.key}
                    aria-selected={isActive}
                    className={`cursor-pointer border-t border-slate-800 ${
                      rejected
                        ? isActive
                          ? "bg-rose-900/60 text-rose-50"
                          : "bg-rose-950/40 text-rose-100"
                        : isActive
                          ? "bg-slate-800/80"
                          : "hover:bg-slate-900"
                    }`}
                    data-testid={`msg-${row.status}`}
                    onClick={() =>
                      setPicked({ base: defaultSelected, key: row.key })
                    }
                  >
                    <td className="px-3 py-2 font-mono">{index + 1}</td>
                    <td className="px-3 py-2 font-mono">
                      {messageTypeLabel(dict, row.msgType)}
                    </td>
                    <td className="px-3 py-2">
                      {row.direction === "sol_to_eth"
                        ? dict.dirSolToEth
                        : row.direction === "eth_to_sol"
                          ? dict.dirEthToSol
                          : dict.networkNoValue}
                    </td>
                    <td className="px-3 py-2">
                      {messageStatusLabel(dict, row.status)}
                    </td>
                    <td className="px-3 py-2 font-mono">
                      {row.quorum ?? dict.networkNoValue}
                    </td>
                    <td className="px-3 py-2 font-mono">
                      {href ? (
                        <a
                          className="text-cyan-300 hover:underline"
                          href={href}
                          rel="noopener noreferrer"
                          target="_blank"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {hash}
                        </a>
                      ) : (
                        hash
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-400">
                      {row.timeLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {active ? (
        <div
          className="min-w-0 space-y-2 border-t border-slate-800 px-4 py-3 text-xs text-slate-300"
          data-testid="network-detail"
        >
          <p className="font-semibold text-slate-100">{dict.networkDetailTitle}</p>
          <dl className="min-w-0 space-y-1">
            {active.messageId ? (
              <div className="min-w-0">
                <dt className="text-slate-500">
                  {active.idKind === "transferId"
                    ? dict.networkDetailTransferId
                    : dict.networkDetailMessageId}
                </dt>
                <dd className="min-w-0 break-all font-mono">{active.messageId}</dd>
              </div>
            ) : null}
            {active.hash ? (
              <div className="min-w-0">
                <dt className="text-slate-500">{dict.networkDetailTx}</dt>
                <dd className="min-w-0 break-all font-mono">{active.hash}</dd>
              </div>
            ) : null}
          </dl>
          <p className="break-words">{active.detail}</p>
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

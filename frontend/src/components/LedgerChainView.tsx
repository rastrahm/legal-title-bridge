"use client";

import { useOptionalLocale } from "@/components/Providers";
import { t } from "@/lib/i18n";
import { verifyLedgerChain, type LedgerEntry } from "@/lib/ledger";

export interface LedgerChainViewProps {
  entries: LedgerEntry[];
  okLabel: string;
  brokenLabel: string;
}

/**
 * Recalculates ledger hashes in the browser and reports integrity.
 */
export function LedgerChainView({
  entries,
  okLabel,
  brokenLabel,
}: LedgerChainViewProps) {
  const dict = t(useOptionalLocale());
  const result = verifyLedgerChain(entries);

  return (
    <section aria-label={dict.ariaLedger} className="min-w-0 space-y-3">
      <h2 className="text-lg font-semibold">{dict.ariaLedger}</h2>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500" data-testid="ledger-status">
          {dict.ledgerEmpty}
        </p>
      ) : result.ok ? (
        <p className="text-emerald-300" data-testid="ledger-status">
          {okLabel}
        </p>
      ) : (
        <p className="text-rose-300" data-testid="ledger-status">
          {brokenLabel} #{result.breakAt + 1}
        </p>
      )}
      <ol className="min-w-0 space-y-2 text-xs text-slate-400">
        {entries.map((e, i) => (
          <li
            key={`${e.entryHash}-${i}`}
            className="min-w-0 rounded-lg border border-slate-800 bg-slate-900/40 p-3"
            data-testid={`ledger-entry-${i}`}
          >
            <p className="font-semibold text-slate-200">
              {dict.ledgerEntry} {i + 1}
            </p>
            <dl className="mt-1 min-w-0 space-y-1">
              <div className="min-w-0">
                <dt className="text-slate-500">{dict.ledgerHash}</dt>
                <dd className="min-w-0 break-all font-mono text-slate-300">
                  {e.entryHash}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-slate-500">{dict.ledgerData}</dt>
                <dd className="min-w-0 break-all font-mono">{e.data}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </section>
  );
}

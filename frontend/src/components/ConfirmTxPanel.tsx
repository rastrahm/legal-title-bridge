"use client";

import { useOptionalLocale } from "@/components/Providers";
import { t, type Dictionary } from "@/lib/i18n";
import type { DecodedTxView } from "@/lib/tx/decode";

export interface ConfirmTxPanelProps {
  title: string;
  hint: string;
  decoded: DecodedTxView;
  simulationOk: boolean | null;
  simulationError?: string;
  disabled?: boolean;
  confirmLabel?: string;
  simOkLabel?: string;
  simFailLabel?: string;
  onConfirm: () => void;
}

function argLabel(dict: Dictionary, key: string): string {
  const labels: Record<string, string> = {
    assetId: dict.argAssetId,
    amount: dict.argAmount,
    toHolder: dict.argHolder,
    from: dict.argFrom,
    to: dict.argTo,
    transferId: dict.argTransferId,
    resolutionHash: dict.argResolution,
    pendingTransferId: dict.argPendingTransfer,
    data: dict.argData,
  };
  const label = labels[key];
  return label ? `${label} (${key})` : key;
}

/**
 * W4 confirmation surface built from decoded transaction + simulation result.
 */
export function ConfirmTxPanel({
  title,
  hint,
  decoded,
  simulationOk,
  simulationError,
  disabled,
  confirmLabel,
  simOkLabel,
  simFailLabel,
  onConfirm,
}: ConfirmTxPanelProps) {
  const dict = t(useOptionalLocale());
  return (
    <section
      aria-label={title}
      className="min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <h2 className="text-lg font-semibold text-slate-50">{title}</h2>
      <p className="text-sm text-slate-400">{hint}</p>
      <dl className="grid gap-2 text-sm text-slate-200">
        <div className="min-w-0">
          <dt className="text-slate-500">{dict.confirmTo}</dt>
          <dd className="break-all" data-testid="confirm-to">
            {decoded.to}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-slate-500">{dict.confirmFunction}</dt>
          <dd className="break-all" data-testid="confirm-fn">
            {decoded.functionName}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-slate-500">{dict.confirmValue}</dt>
          <dd className="break-all" data-testid="confirm-value">
            {decoded.value}
          </dd>
        </div>
        {Object.entries(decoded.args).map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-slate-500">{argLabel(dict, k)}</dt>
            <dd className="break-all" data-testid={`confirm-arg-${k}`}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
      {simulationOk === false ? (
        <p role="alert" className="break-words text-sm text-rose-300">
          {simulationError ?? simFailLabel ?? dict.simFail}
        </p>
      ) : null}
      {simulationOk === true ? (
        <p className="text-sm text-emerald-300">{simOkLabel ?? dict.simOk}</p>
      ) : null}
      <button
        type="button"
        data-testid="btn-confirm-sign"
        className="rounded-full bg-cyan-300 px-5 py-2 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={disabled || simulationOk === false}
        onClick={onConfirm}
      >
        {confirmLabel ?? dict.btnSign}
      </button>
    </section>
  );
}

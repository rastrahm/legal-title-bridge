"use client";

import Link from "next/link";

import { useApp } from "@/components/Providers";
import { sanitizeHttpsUrl } from "@/lib/links";
import { t } from "@/lib/i18n";
import { getTourStepCopy } from "@/lib/tour/copy";
import { evidenceForStep, evidenceLinkHref } from "@/lib/tour/evidence";
import {
  nextTourStep,
  prevTourStep,
  TOUR_STEP_COUNT,
  tourHref,
  type TourStepId,
} from "@/lib/tour/steps";

export interface TourExplainProps {
  step: TourStepId;
}

/**
 * Always-visible explanation for a visitor tour step (not a collapsible ?).
 */
export function TourExplain({ step }: TourExplainProps) {
  const { locale } = useApp();
  const dict = t(locale);
  const copy = getTourStepCopy(step, locale);
  const prev = prevTourStep(step);
  const next = nextTourStep(step);
  const hashes = evidenceForStep(step);

  return (
    <section
      className="space-y-4 rounded-2xl border border-cyan-900/50 bg-slate-900/60 p-5"
      data-testid="tour-explain"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
        {dict.tourStep} {step} {dict.tourOf} {TOUR_STEP_COUNT}
      </p>
      <h2 className="text-2xl font-semibold text-slate-50">{copy.title}</h2>
      <p className="max-w-3xl leading-7 text-slate-300">{copy.explain}</p>
      <p className="text-sm text-amber-100/90">
        <span className="font-medium text-amber-200">{dict.tourFact}: </span>
        {copy.fact}
      </p>
      {hashes.length > 0 ? (
        <ul className="space-y-2 text-sm">
          {hashes.map((item) => {
            const raw = evidenceLinkHref(item);
            const href = raw ? sanitizeHttpsUrl(raw) : null;
            return (
              <li key={`${item.label}:${item.hash}`} className="font-mono text-xs">
                <span className="text-slate-400">{item.label}: </span>
                {href ? (
                  <a
                    className="text-cyan-300 hover:underline"
                    href={href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {item.hash}
                  </a>
                ) : (
                  <span className="text-slate-200">{item.hash}</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-3 pt-2">
        {prev ? (
          <Link
            className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:border-cyan-300"
            href={tourHref(prev)}
            data-testid="tour-prev"
          >
            {dict.tourPrev}
          </Link>
        ) : null}
        {next ? (
          <Link
            className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200"
            href={tourHref(next)}
            data-testid="tour-next"
          >
            {dict.tourNext}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

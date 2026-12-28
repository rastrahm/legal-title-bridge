/**
 * Localized labels for on-chain asset state and certification kinds.
 */

import type { Dictionary } from "@/lib/i18n";

/** Translate a TitleRegistry AssetState name. */
export function assetStateLabel(dict: Dictionary, state: string): string {
  switch (state) {
    case "Unknown":
      return dict.assetStateUnknown;
    case "Active":
      return dict.assetStateActive;
    case "Paused":
      return dict.assetStatePaused;
    case "Frozen":
      return dict.assetStateFrozen;
    default:
      return state;
  }
}

/** Translate a certification kind shown on the lot sheet. */
export function certificationLabel(dict: Dictionary, kind: string): string {
  switch (kind) {
    case "existence+registral":
      return dict.certExistenceRegistry;
    case "existence":
      return dict.certExistence;
    case "registry":
    case "registral":
      return dict.certRegistry;
    default:
      return kind;
  }
}

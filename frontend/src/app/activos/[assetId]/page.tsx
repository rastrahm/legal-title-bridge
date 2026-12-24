import { Suspense } from "react";

import { AssetDetailClient } from "./AssetDetailClient";
import { AssetInvalid, AssetLoading } from "./AssetInvalid";
import { parseAssetId } from "@/lib/asset-id";

/**
 * Public asset explorer — server page passes params + lab flags into client tree.
 */
export default async function AssetDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ assetId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { assetId: raw } = await params;
  const sp = await searchParams;
  const assetId = parseAssetId(raw);

  if (!assetId) {
    return <AssetInvalid />;
  }

  const flag = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] === "1" : v === "1";
  };

  return (
    <Suspense
      fallback={<AssetLoading />}
    >
      <AssetDetailClient
        assetId={assetId}
        e2eXss={flag("e2eXss")}
        e2eBreakLedger={flag("e2eBreakLedger")}
        endpointParam={
          typeof sp.endpoint === "string" ? sp.endpoint : undefined
        }
        programParam={typeof sp.program === "string" ? sp.program : undefined}
      />
    </Suspense>
  );
}

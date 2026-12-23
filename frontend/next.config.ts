import path from "node:path";
import { fileURLToPath } from "node:url";

import type { NextConfig } from "next";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Lab UI is fully client-interactive (wallets/demo); Cache Components instant
  // validation fights Playwright hydration. Re-enable when pages are static.
  cacheComponents: false,
  transpilePackages: ["@legal-title-bridge/shared"],
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async headers() {
    // CSP with a per-request nonce lives in src/proxy.ts so Next can hydrate.
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  turbopack: {
    root: path.join(rootDir, ".."),
    resolveAlias: {
      "@legal-title-bridge/shared": path.join(
        rootDir,
        "../shared/src/index.ts",
      ),
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

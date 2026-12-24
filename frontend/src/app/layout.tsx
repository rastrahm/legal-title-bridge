import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { Providers } from "@/components/Providers";
import type { Locale } from "@/lib/i18n";

import "./globals.css";

export const metadata: Metadata = {
  title: "Legal Title Bridge",
  description:
    "Puente Ethereum–Solana para títulos legales tokenizados (módulo 22).",
};

/**
 * Root layout — CSP nonce requires a request-time render (see src/proxy.ts).
 * Frame guards stay in next.config.ts headers.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Static HTML cannot carry a unique nonce; wait for the incoming request.
  await connection();
  const stored = (await cookies()).get("ltb-locale")?.value;
  const locale: Locale = stored === "en" ? "en" : "es";
  return (
    <html lang={locale} className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-950 text-slate-50">
        <Providers initialLocale={locale}>{children}</Providers>
      </body>
    </html>
  );
}

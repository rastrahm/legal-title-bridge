import { redirect } from "next/navigation";

import { parseLocale } from "@/lib/locale";

/**
 * Visitor tour entry — first step of the eight-step walkthrough.
 * Keeps ?lang= so the redirect lands in the requested language.
 */
export default async function TourIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await searchParams;
  const locale = parseLocale(typeof lang === "string" ? lang : null);
  redirect(locale ? `/tour/1?lang=${locale}` : "/tour/1");
}

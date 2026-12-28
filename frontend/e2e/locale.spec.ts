import { expect, test } from "@playwright/test";

import { waitForAppHooks } from "./helpers";

test("?lang= wins over a stored preference and persists", async ({ page }) => {
  await page.goto("/?lang=es");
  await waitForAppHooks(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");

  await page.goto("/tour?lang=en");
  await waitForAppHooks(page);
  await expect(page).toHaveURL(/\/tour\/1\?lang=en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem("ltb-locale")))
    .toBe("en");

  await page.goto("/");
  await waitForAppHooks(page);
  await page.reload();
  await waitForAppHooks(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("falls back to the browser language", async ({ request }) => {
  const es = await request.get("/", { headers: { "accept-language": "es-AR,es;q=0.9" } });
  expect(await es.text()).toMatch(/<html[^>]*lang="es"/);
  const fr = await request.get("/", { headers: { "accept-language": "fr-FR" } });
  expect(await fr.text()).toMatch(/<html[^>]*lang="en"/);
});

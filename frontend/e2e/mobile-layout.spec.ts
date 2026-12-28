import { expect, test } from "@playwright/test";

import { waitForAppHooks } from "./helpers";

const ASSET =
  "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

const PUBLIC_ROUTES = [
  "/",
  "/tour",
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/tour/${n}`),
  "/activos",
  `/activos/${ASSET}`,
  "/comprador",
  "/cartera",
  "/cartera/comprar",
  "/cartera/vender",
  "/cartera/firmar",
  "/operador",
  "/verificador",
  "/puente",
];

test.use({ viewport: { width: 390, height: 844 } });

test("public routes have no horizontal page overflow at 390px", async ({
  page,
}) => {
  test.setTimeout(240_000);
  for (const route of PUBLIC_ROUTES) {
    await page.goto(route);
    await waitForAppHooks(page);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `horizontal overflow on ${route}`).toBeLessThanOrEqual(
      clientWidth,
    );
  }
});

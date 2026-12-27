import { expect, test } from "@playwright/test";
import { route } from "./paths";

/**
 * A font can fail without any error: one variable in the wrong place, and the page
 * quietly shows whatever font the visitor's device has. So this asks the browser
 * what every piece of text is really set in, and that the files arrived.
 */
for (const path of ["/", "/work/", "/work/jims-franchise-loan/"]) {
  test(`every word on ${path} is in the site's own fonts`, async ({ page }) => {
    await page.goto(route(path));
    const wrong = await page.evaluate(async () => {
      await document.fonts.ready;
      const found = new Set<string>();
      for (const el of document.querySelectorAll("body *")) {
        if (!(el instanceof HTMLElement) || el.closest("script, style, noscript")) continue;
        if (![...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())) continue;
        const first = getComputedStyle(el).fontFamily.split(",")[0].replaceAll('"', "");
        // font-mono is the device's own monospace, on purpose: small labels only.
        if (!/^(Instrument Sans|Fraunces|ui-monospace)$/.test(first)) found.add(`${first}: ${el.textContent?.trim().slice(0, 40)}`);
      }
      return [...found];
    });
    expect(wrong).toEqual([]);
    // `document.fonts.check()` says yes to a font that does not exist, so read the loaded files.
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replaceAll('"', "")));
    expect(loaded).toEqual(expect.arrayContaining(["Instrument Sans", "Fraunces"]));
  });
}

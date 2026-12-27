import { expect, test } from "@playwright/test";
import { work } from "../content/work";
import { hydrated, route } from "./paths";

/**
 * Case studies are pages, not a modal: each one has its own address, so it can be
 * linked from a message or a job application. The only dialogs left are the image
 * viewer and the résumé preview, which share the contract in lib/useDialog.ts.
 */

const DIALOG = '[role="dialog"]';

// The dev server compiles each case-study page on its first visit. Two workers
// asking for the same uncompiled page at once can make Next 15's dev server read a
// half-written manifest ("Unexpected end of JSON input"), so these run in order.
// The static export has no such step; the build check covers the shipped pages.
test.describe.configure({ mode: "serial", timeout: 60_000 });

test("a home-page card links to its case study page", async ({ page }) => {
  await page.goto(route());
  const link = page.locator("#work article").first().getByRole("link", { name: /Case study/ });
  await expect(link).toHaveAttribute("href", route("/work/jims-franchise-loan/"));
  await link.click();
  await expect(page).toHaveURL(/\/work\/jims-franchise-loan\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Jim's Franchise Loan");
});

test("a case study leads with why it matters, then problem, build and results", async ({ page }) => {
  await page.goto(route("/work/document-hub/"));
  await expect(page.locator("header p").filter({ hasText: "Why it matters:" })).toBeVisible();
  for (const label of ["The business problem", "What I built", "Results"]) {
    await expect(page.getByRole("heading", { level: 2, name: label })).toBeVisible();
  }
  // The address someone shares is the one search engines are told about.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/portfolio\/work\/document-hub\/$/);
});

test("the key figures count up to the real values, and only where there are some", async ({ page }) => {
  // The count-up only starts while the strip is still waiting to appear, so the wait is
  // stretched here: otherwise a slow machine would skip it and this would prove nothing.
  await page.route("**/work/cebuano-speech-to-text/", async (r) => {
    const response = await r.fetch();
    const wait = "<style>[data-metrics]{animation-delay:3s!important}</style></head>";
    await r.fulfill({ response, body: (await response.text()).replace("</head>", wait) });
  });
  await page.goto(route("/work/cebuano-speech-to-text/"));
  const figures = page.locator("[data-metrics] dd");
  await expect(figures).toHaveText(["0.00%", "0.00%", "0", "0"]);
  await expect(figures).toHaveText(["4.15%", "1.16%", "552", "3,622"], { timeout: 10_000 });
  await page.goto(route("/work/rag-gmail-reply-assistant/"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-metrics]")).toHaveCount(0);
});

// Small numbers are written as words in the text ("nine stages").
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

test("every key figure is one the case study itself states", () => {
  for (const item of work) {
    const text = [item.problem, item.build, item.value, ...item.results, ...(item.shots ?? []).map((s) => s.caption)].join(" ");
    for (const metric of item.metrics ?? []) {
      const figure = metric.value.match(/\d[\d,.]*/)?.[0];
      if (!figure) continue;
      // The whole number, so 19 does not pass because the text says 191.
      const digits = `(?<![\\d.,])${figure.replace(".", "\\.")}(?![\\d]|[.,]\\d)`;
      const word = WORDS[Number(figure)];
      expect(text, `${item.slug}: ${metric.value}`).toMatch(new RegExp(word ? `${digits}|\\b${word}\\b` : digits, "i"));
    }
  }
});

test("search engines get a distinct description and the right data on every page", async ({ request }) => {
  const pages = await Promise.all(
    work.map(async (item) => ({ item, html: await (await request.get(route(`/work/${item.slug}/`))).text() })),
  );
  const home = await (await request.get(route())).text();
  expect(home).toContain('"@type":"ProfilePage"');

  for (const { item, html } of pages) {
    const meta = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    expect(meta?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&"), item.slug).toBe(item.description);
    expect(item.description.length, item.slug).toBeGreaterThanOrEqual(110);
    expect(item.description.length, item.slug).toBeLessThanOrEqual(160);
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    // The profile belongs to the home page alone.
    expect(data, item.slug).toHaveLength(1);
    const [creative, trail] = data[0]["@graph"];
    expect(creative).toMatchObject({ "@type": "CreativeWork", name: item.title, description: item.description });
    expect(creative.url).toMatch(new RegExp(`^https://[^/]+/portfolio/work/${item.slug}/$`));
    // The author is the same person the home page describes, matched by id.
    expect(home).toContain(`"@id":"${creative.author["@id"]}"`);
    expect(trail.itemListElement).toHaveLength(3);
  }
  expect(new Set(work.map((item) => item.description)).size).toBe(work.length);
});

test("previous and next walk through every case study", async ({ page }) => {
  await page.goto(route("/work/jims-franchise-loan/"));
  const next = page.getByRole("navigation", { name: "More case studies" }).getByRole("link").last();
  await next.click();
  await expect(page).toHaveURL(/\/work\/company-radar\/$/);
});

test("a screen opens full size and Escape returns focus to it", async ({ page }) => {
  await page.goto(route("/work/document-hub/"));
  await hydrated(page);
  const first = page.getByRole("button", { name: /^Enlarge:/ }).first();
  await first.click();
  await expect(page.locator(DIALOG)).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement) ?? false);
    expect(inside, `focus left the viewer on press ${i + 1}`).toBe(true);
  }
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Shift+Tab");
    const inside = await page.evaluate(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement) ?? false);
    expect(inside, `focus left the viewer on shift-press ${i + 1}`).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(page.locator(DIALOG)).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(first).toBeFocused();
});

test("any screen opens at its own place in the set, and the arrow keys walk it", async ({ page }) => {
  await page.goto(route("/work/document-hub/"));
  await hydrated(page);
  const third = page.getByRole("button", { name: /^Enlarge:/ }).nth(2);
  await third.click();
  await expect(page.locator(DIALOG)).toContainText("3 / 6");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(DIALOG)).toContainText("4 / 6");
  await page.keyboard.press("Escape");
  await expect(page.locator(DIALOG)).toHaveCount(0);
  await expect(third).toBeFocused();
});

test("the résumé dialog honours the same contract", async ({ page }) => {
  await page.goto(route());
  await hydrated(page);
  const opener = page.getByRole("button", { name: /Résumé/ });
  await opener.click();
  await expect(page.locator(DIALOG)).toBeVisible();

  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement) ?? false);
    expect(inside, `focus left the résumé dialog on press ${i + 1}`).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(page.locator(DIALOG)).toHaveCount(0);
  await expect(opener).toBeFocused();
});

/**
 * Makes one 1200×630 JPEG share image per case study: the category, the title and
 * Kyle's name on the left, and the case study's card image framed on the right,
 * in the site's dark tokens (the same look as the LinkedIn banner).
 *
 *   npm run og
 *
 * Writes public/assets/og/<slug>.jpg for every work.ts entry with an `image`.
 * LinkedIn and other link previews do not reliably show WebP, so the case-study
 * pages point their og:image here instead of at the .webp thumbnail. Re-run it
 * after changing a title, category or card image, and commit the output.
 *
 * The card holds no sentence of copy on purpose: LinkedIn prints the page's
 * og:title under the image, and a value line is unreadable at preview size.
 */
import { mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
// sharp ships with Next; it is not a direct dependency of this project.
const sharp = require("sharp");

const W = 1200;
const H = 630;
const root = path.resolve(import.meta.dirname, "..");
const source = readFileSync(path.join(root, "content/work.ts"), "utf8");

// Each work.ts entry opens with a two-space `{` line; its fields sit at four spaces.
const field = (block, name) => block.match(new RegExp(`^\\s{4}${name}: "([^"]+)"`, "m"))?.[1];
const entries = source
  .split(/^ {2}\{$/m)
  .slice(1)
  .map((block) => ({
    slug: field(block, "slug"),
    title: field(block, "title"),
    category: field(block, "category"),
    image: field(block, "image"),
  }))
  .filter((e) => e.slug && e.title && e.image);

// Inlined, because a page made with setContent may not load file:// images.
const MIME = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
const dataUri = (image) => {
  const file = path.join(root, "public/assets", image);
  return `data:${MIME[path.extname(file).toLowerCase()]};base64,${readFileSync(file).toString("base64")}`;
};

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// "Open-Source" must not break at its hyphen.
const keepHyphens = (s) => s.replace(/\S+-\S+/g, (w) => `<span style="white-space:nowrap">${w}</span>`);

const card = ({ title, category, image }) => `<!doctype html>
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@1,9..144,400&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>
  /* app/globals.css .dark tokens */
  :root { --bg:#0a0a0a; --fg:#f5f5f4; --muted:#a1a1aa; --border:#262626; }
  * { margin:0; box-sizing:border-box; }
  html, body { width:${W}px; height:${H}px; overflow:hidden; }
  body {
    font-family:"Instrument Sans", sans-serif; color:var(--fg); position:relative;
    background:
      radial-gradient(760px 420px at 80% 10%, rgb(255 255 255 / 0.08), transparent 70%),
      radial-gradient(560px 320px at 0% 110%, rgb(255 255 255 / 0.04), transparent 70%),
      var(--bg);
  }
  /* The site's hairline grid, faded toward the text side. */
  body::before {
    content:""; position:absolute; inset:0;
    background-image:
      linear-gradient(to right, rgb(255 255 255 / 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgb(255 255 255 / 0.045) 1px, transparent 1px);
    background-size:60px 60px;
    -webkit-mask-image:linear-gradient(to right, transparent 20%, #000 75%);
  }
  .text { position:absolute; left:64px; top:64px; bottom:60px; width:500px;
          display:flex; flex-direction:column; }
  .eyebrow { font-family:"JetBrains Mono", monospace; font-size:15px; letter-spacing:0.2em;
             text-transform:uppercase; color:var(--muted); }
  h1 { margin-top:22px; font-weight:600; font-size:58px; line-height:1.04; letter-spacing:-0.028em;
       text-wrap:balance; }
  .foot { margin-top:auto; }
  .rule { height:1px; background:var(--border); margin-bottom:18px; }
  .name { font-size:22px; font-weight:600; }
  .name em { font-family:"Fraunces", serif; font-weight:400; font-style:italic; color:var(--muted);
             margin-left:6px; }
  /* The product screen, running off the right and bottom edges. */
  .shot { position:absolute; left:612px; top:72px; width:640px; height:620px;
          border:1px solid var(--border); border-radius:16px; overflow:hidden;
          background:#141414; box-shadow:0 30px 80px -20px rgb(0 0 0 / 0.8); }
  .shot img { width:100%; height:100%; object-fit:cover; object-position:top left; display:block; }
</style></head>
<body>
  <div class="text">
    <div class="eyebrow">Case study · ${escape(category ?? "")}</div>
    <h1>${keepHyphens(escape(title))}</h1>
    <div class="foot">
      <div class="rule"></div>
      <div class="name">Kyle Gregory Ibo<em>portfolio</em></div>
    </div>
  </div>
  <div class="shot"><img src="${dataUri(image)}"></div>
</body></html>`;

const out = path.join(root, "public/assets/og");
mkdirSync(out, { recursive: true });

// Playwright 1.63 expects a Chromium build that may be missing; Edge is always on Windows.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });

for (const entry of entries) {
  await page.setContent(card(entry), { waitUntil: "networkidle" });
  // Webfonts load from Google; a screenshot taken before they swap in renders the fallback.
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: "png" });
  const file = path.join(out, `${entry.slug}.jpg`);
  await sharp(png).resize(W, H).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`og/${entry.slug}.jpg  ${(statSync(file).size / 1024).toFixed(1)}KB  <-  ${entry.image}`);
}

await browser.close();

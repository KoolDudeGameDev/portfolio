/**
 * Makes one 1200×630 JPEG share image per case study, from its card image.
 *
 *   npm run og
 *
 * Writes public/assets/og/<slug>.jpg for every work.ts entry with an `image`.
 * LinkedIn and other link previews do not reliably show WebP, so the case-study
 * pages point their og:image here instead of at the .webp thumbnail. Re-run it
 * after changing a card image or adding a case study, and commit the output.
 */
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
// sharp ships with Next; it is not a direct dependency of this project.
const sharp = require("sharp");

const root = path.resolve(import.meta.dirname, "..");
const source = readFileSync(path.join(root, "content/work.ts"), "utf8");

// Every entry writes `slug` before `image`, so each slug is paired with the
// first image that follows it, before the next slug.
const entries = source.split(/^\s{4}slug: "/m).slice(1).map((chunk) => ({
  slug: chunk.slice(0, chunk.indexOf('"')),
  image: chunk.match(/^\s{4}image: "([^"]+)"/m)?.[1],
}));

const out = path.join(root, "public/assets/og");
mkdirSync(out, { recursive: true });

for (const { slug, image } of entries) {
  if (!image) continue;
  await sharp(path.join(root, "public/assets", image))
    .resize(1200, 630, { fit: "cover", position: "top" })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(out, `${slug}.jpg`));
  console.log(`og/${slug}.jpg  <-  ${image}`);
}

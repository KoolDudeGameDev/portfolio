import type { MetadataRoute } from "next";
import { work } from "@/content/work";
import { asset, SITE_ORIGIN } from "@/lib/site";

// Static export emits this to /sitemap.xml at build. metadataBase is the origin
// only, so each URL is SITE_ORIGIN + the base-path-aware asset() path.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (path: string) => `${SITE_ORIGIN}${asset(path)}`;
  const now = new Date();
  const routes = [
    { url: abs("/"), priority: 1 },
    { url: abs("/work/"), priority: 0.8 },
    ...work.map((item) => ({ url: abs(`/work/${item.slug}/`), priority: 0.6 })),
  ];
  return routes.map((r) => ({ ...r, lastModified: now, changeFrequency: "monthly" as const }));
}

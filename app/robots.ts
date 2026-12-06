import type { MetadataRoute } from "next";
import { asset, SITE_ORIGIN } from "@/lib/site";

// Emits /robots.txt at build. On the github.io project path this file sits at
// /portfolio/robots.txt, which crawlers ignore (they read the host root only);
// it becomes effective on a custom domain. The sitemap is also submitted in
// Google Search Console, which does not depend on robots.txt.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_ORIGIN}${asset("/sitemap.xml")}`,
  };
}

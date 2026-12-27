import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/CaseStudy";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { work, type WorkItem } from "@/content/work";
import { asset, SITE_ORIGIN, site } from "@/lib/site";

// Every case study is exported as plain HTML at /work/<slug>/; nothing else exists.
export const dynamicParams = false;

export function generateStaticParams() {
  return work.map((item) => ({ slug: item.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = work.find((w) => w.slug === slug);
  if (!item) return {};
  const title = `${item.title} — Case study by Kyle Gregory Ibo`;
  // metadataBase is the origin only, so the base path has to be in every URL here.
  const url = asset(`/work/${slug}/`);
  // A page-level openGraph replaces the layout's whole object, so the share image is repeated.
  // Each case study shares its own screen (JPEGs from `npm run og`); the site banner is the fallback.
  const og = item.image
    ? { url: asset(`/assets/og/${slug}.jpg`), width: 1200, height: 630, alt: item.title }
    : { url: asset("/assets/og.png"), width: 1200, height: 630, alt: "Kyle Gregory Ibo — Full-Stack & Automations Developer" };
  return {
    title,
    description: item.description,
    alternates: { canonical: url },
    openGraph: { title, description: item.description, type: "article", url, siteName: "Kyle Gregory Ibo", images: [og] },
    twitter: { card: "summary_large_image", title, description: item.description, images: [og.url] },
  };
}

/**
 * What this page is and where it sits, for search engines. The author points at the
 * Person on the home page by @id, so every case study counts toward one profile.
 */
function jsonLd(item: WorkItem) {
  const abs = (path: string) => `${SITE_ORIGIN}${asset(path)}`;
  const url = abs(`/work/${item.slug}/`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: item.title,
        description: item.description,
        url,
        ...(item.image ? { image: abs(`/assets/og/${item.slug}.jpg`) } : {}),
        genre: "Case study",
        keywords: [item.category, ...item.tech].join(", "),
        inLanguage: "en",
        author: { "@type": "Person", "@id": `${abs("/")}#person`, name: site.name, url: abs("/") },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
          { "@type": "ListItem", position: 2, name: "All work", item: abs("/work/") },
          { "@type": "ListItem", position: 3, name: item.title, item: url },
        ],
      },
    ],
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const index = work.findIndex((w) => w.slug === slug);
  if (index < 0) notFound();
  const prev = work[(index - 1 + work.length) % work.length];
  const next = work[(index + 1) % work.length];
  return (
    <>
      {/* Built from content/work.ts at build time, so it carries no user input. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(work[index])) }}
      />
      <Navbar />
      <main>
        <CaseStudy item={work[index]} prev={prev} next={next} />
      </main>
      <div className="ink ink-band">
        <Footer />
      </div>
    </>
  );
}

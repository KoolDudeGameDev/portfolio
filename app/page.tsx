import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Showcase } from "@/components/Showcase";
import { Services } from "@/components/Services";
import { BuildFlow } from "@/components/BuildFlow";
import { Work } from "@/components/Work";
import { TechStack } from "@/components/TechStack";
import { Experience } from "@/components/Experience";
import { About } from "@/components/About";
import { Book, Contact } from "@/components/Contact";
import { asset, SITE_ORIGIN, site } from "@/lib/site";

// ProfilePage + Person so Google and AI answer engines read this page as being
// about Kyle. The description is the identity line used on LinkedIn and GitHub
// too: keep them word for word alike. Absolute URLs via SITE_ORIGIN + asset.
const home = `${SITE_ORIGIN}${asset("/")}`;
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: home,
  mainEntity: {
    "@type": "Person",
    "@id": `${home}#person`,
    name: site.name,
    alternateName: ["Kyle Ibo", "KoolDudeGameDev"],
    jobTitle: site.role,
    description:
      "Kyle Gregory Ibo is a full-stack and automations developer based in Cebu, Philippines. He builds custom CRMs, web apps and workflow automation with Next.js, TypeScript, Supabase, n8n and GoHighLevel, for clients in Australia, the Philippines and abroad.",
    url: home,
    // A photo of the person, not the share banner: that is what a profile
    // result or knowledge panel shows.
    image: `${SITE_ORIGIN}${asset("/assets/photo.webp")}`,
    email: `mailto:${site.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Cebu", addressCountry: "PH" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Cebu Technological University" },
    knowsAbout: [
      "Full-stack development",
      "Workflow automation",
      "Systems integration",
      "Next.js",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "n8n",
      "GoHighLevel",
      "Speech recognition",
    ],
    sameAs: [site.socials.github, site.socials.linkedin, site.socials.facebook],
  },
};

export default function Home() {
  return (
    <>
      {/* Person structured data. Static JSON from build-time constants, so
          dangerouslySetInnerHTML carries no user input. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Navbar />
      {/* `snap-page` turns on one-screen-per-section. See globals.css. */}
      <main className="snap-page">
        <Hero />
        {/* The project carousel, unnumbered: it is proof, not a chapter. */}
        <Showcase />
        <Services />
        {/* How a build goes and what you keep. Unnumbered, like the carousel. */}
        <BuildFlow />
        <Work />
        <TechStack />
        <Experience />
        <About />
        <Book />
        {/* FAQ, form and footer, as one connected band. */}
        <Contact />
      </main>
    </>
  );
}

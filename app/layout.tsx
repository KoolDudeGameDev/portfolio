import type { Metadata } from "next";
import { Instrument_Sans, Fraunces } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { asset, SITE_ORIGIN, site } from "@/lib/site";
import "./globals.css";

// Google Search Console verification. Paste the token from Search Console into
// NEXT_PUBLIC_GSC_VERIFICATION (repo/Vercel/Pages env); empty = no tag emitted.
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "";

// Person schema so Google can show Kyle as a person (knowledge panel, rich
// results), not just an unlabelled page. Absolute URLs via SITE_ORIGIN + asset.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: `${SITE_ORIGIN}${asset("/")}`,
  image: `${SITE_ORIGIN}${asset("/assets/og.png")}`,
  address: { "@type": "PostalAddress", addressLocality: "Cebu", addressCountry: "PH" },
  sameAs: [site.socials.github, site.socials.linkedin, site.socials.facebook],
};

// A grotesque with drawn personality rather than a neutral UI face — on a
// palette with no color, the type carries the design, and it has to stand
// next to Fraunces without disappearing.
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kyle Gregory Ibo — Full-Stack & Automations Developer",
  description:
    "I help growing businesses replace spreadsheets and manual work with custom web apps and automation, then hand over everything needed to run them. Based in Cebu, Philippines, working with clients in Australia, the Philippines and internationally.",
  keywords: [
    "full-stack developer",
    "automation developer",
    "custom web apps",
    "systems integration",
    "web developer",
    "n8n",
    "GoHighLevel",
    "backend developer",
    "React",
    "TypeScript",
    "Supabase",
    "Next.js",
    "remote developer Philippines",
    "Kyle Gregory Ibo",
  ],
  authors: [{ name: "Kyle Gregory Ibo" }],
  // Absolute URLs are required by link scrapers; without metadataBase the share
  // card resolves to a relative path and no preview renders at all.
  metadataBase: new URL(SITE_ORIGIN),
  // Self-referencing canonical for the home page so Google settles on one URL.
  alternates: { canonical: asset("/") },
  ...(gscVerification ? { verification: { google: gscVerification } } : {}),
  openGraph: {
    title: "Kyle Gregory Ibo — Full-Stack & Automations Developer",
    description:
      "Custom web apps and the automation behind them, handed over with everything you need to run them.",
    type: "website",
    url: asset("/"),
    siteName: "Kyle Gregory Ibo",
    images: [
      {
        url: asset("/assets/og.png"),
        width: 1200,
        height: 630,
        alt: "Kyle Gregory Ibo — Full-Stack & Automations Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kyle Gregory Ibo — Full-Stack & Automations Developer",
    description:
      "Custom web apps and the automation behind them, handed over with everything you need to run them.",
    images: [asset("/assets/og.png")],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${instrumentSans.variable} ${fraunces.variable} antialiased`}
      >
        {/* Person structured data. Static JSON from build-time constants, so
            dangerouslySetInnerHTML carries no user input. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {/* One fixed radial lift behind the whole page. Painted once, never
            animated, ignores pointers. */}
        <div aria-hidden className="veil" />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

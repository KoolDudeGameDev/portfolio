import type { Metadata } from "next";
import { Instrument_Sans, Fraunces } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { asset, SITE_ORIGIN } from "@/lib/site";
import "./globals.css";

// Google Search Console verification. Paste the token from Search Console into
// NEXT_PUBLIC_GSC_VERIFICATION (repo/Vercel/Pages env); empty = no tag emitted.
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "";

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
    // The font variables belong on <html>: Tailwind defines --font-sans on :root, and a
    // variable set lower down, on <body>, leaves it empty and the page in the system font.
    <html lang="en" className={`${instrumentSans.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body className="antialiased">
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

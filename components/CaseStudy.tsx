import type { CSSProperties, ReactNode } from "react";
import sharp from "sharp";
import { ArrowRight, ArrowUpRight, ChevronLeft, Github } from "./Icons";
import { CaseStudyShot } from "./CaseStudyShot";
import { CountUp } from "./CountUp";
import { workHref, type WorkItem } from "@/content/work";
import { asset } from "@/lib/site";

function linkHref(href: string) {
  return href.startsWith("http") ? href : asset(href);
}

/** The page's one grid: headings and captions on the left, what they describe on the right. */
const spread = "lg:grid lg:grid-cols-[18rem_1fr] lg:gap-x-14";

const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  );
}

function Part({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className={`border-t border-border py-9 md:py-12 ${spread}`}>
      <h2 className="text-2xl font-semibold leading-tight tracking-tight md:text-[1.75rem]">{label}</h2>
      <div className="mt-4 max-w-[34rem] text-lg leading-[1.65] lg:mt-0.5">{children}</div>
    </section>
  );
}

/**
 * A case study as its own page, so it can be linked, shared and found. It reads
 * top to bottom in the site's order: why it matters, the figures, the work itself,
 * then problem, build and results, with the other screens and the next project last.
 *
 * `font-sans` is set here because the body does not pick up Instrument Sans.
 */
export async function CaseStudy({ item, prev, next }: { item: WorkItem; prev: WorkItem; next: WorkItem }) {
  const shots = item.shots?.length ? item.shots : item.image ? [{ src: item.image, caption: "" }] : [];
  const [lead, ...rest] = shots;
  // Read at build time, so the page holds each image's exact space before it loads.
  const sizes = await Promise.all(shots.map((s) => sharp(`public/assets/${s.src}`).metadata()));

  return (
    <article className="px-6 pt-28 pb-16 font-sans md:pt-32 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <a
          href={asset("/work/")}
          className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
        >
          <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          All work
        </a>

        <header className="mt-8 grid gap-9 lg:grid-cols-[1fr_17rem] lg:gap-16">
          <div className="rise">
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.025em] sm:text-5xl md:text-6xl">
              {item.title}
            </h1>
            {/* Why it matters leads, so the outcome comes before the technology. */}
            <p className="mt-6 max-w-[40rem] text-xl leading-[1.55] md:text-[1.375rem]">
              <span className="sr-only">Why it matters: </span>
              {item.value}
            </p>
          </div>

          <dl className="rise grid grid-cols-2 content-start gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-1 lg:pt-2" style={delay(0.08)}>
            <Fact label="Role and client">{item.org}</Fact>
            <Fact label="Type">{item.category}</Fact>
            <Fact label="Status">
              <span className="inline-flex items-center gap-2">
                {/* Green means "running right now" everywhere on the site, so only Active gets it. */}
                {item.status === "Active" ? <span className="h-2 w-2 rounded-full bg-live" /> : null}
                {item.status}
              </span>
            </Fact>
            {item.links?.length ? (
              <Fact label="Links">
                {item.links.map((link) => (
                  <a
                    key={link.label}
                    href={linkHref(link.href)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 underline decoration-fg/30 underline-offset-4 transition-colors hover:decoration-fg"
                  >
                    {link.icon === "github" ? <Github className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    {link.label}
                  </a>
                ))}
              </Fact>
            ) : null}
            <div className="col-span-full">
              <dt className="text-sm text-muted">Stack</dt>
              <dd className="mt-0.5 font-medium">{item.tech.join(", ")}</dd>
            </div>
          </dl>
        </header>

        {item.metrics ? (
          <dl
            data-metrics
            className="rise mt-10 divide-y divide-border border-y border-border sm:flex sm:divide-x sm:divide-y-0 md:mt-12"
            style={delay(0.45)}
          >
            {item.metrics.map((m) => (
              <div
                key={m.label}
                className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 py-4 sm:flex sm:flex-1 sm:flex-col sm:gap-2 sm:px-5 sm:py-6 sm:first:pl-0 sm:last:pr-0 lg:px-7"
              >
                <dt className="order-last text-base leading-snug text-muted">{m.label}</dt>
                <dd className="whitespace-nowrap font-serif text-[2rem] leading-none tracking-[-0.02em] tabular-nums md:text-[2.5rem] lg:text-5xl">
                  <CountUp value={m.value} />
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {lead ? (
          <figure className="rise mt-10 md:mt-12" style={delay(0.16)}>
            <CaseStudyShot shots={shots} index={0} title={item.title} width={sizes[0].width} height={sizes[0].height} lead />
            {lead.caption ? (
              <figcaption className="mt-3 max-w-[30rem] leading-relaxed text-muted">{lead.caption}</figcaption>
            ) : null}
          </figure>
        ) : null}

        <div className="mt-12 md:mt-16">
          <Part label="The business problem">{item.problem}</Part>
          <Part label="What I built">{item.build}</Part>
          <Part label="Results">
            <ul className="space-y-4">
              {item.results.map((r) => (
                <li key={r} className="flex gap-4">
                  <span className="mt-[0.68em] h-1.5 w-1.5 shrink-0 rounded-full bg-fg" />
                  {r}
                </li>
              ))}
            </ul>
          </Part>
        </div>

        {rest.length ? (
          <section className="border-t border-border pt-9 md:pt-12">
            <h2 className="text-2xl font-semibold leading-tight tracking-tight md:text-[1.75rem]">More screens</h2>
            <ul className="mt-7 space-y-10 md:mt-9 md:space-y-14">
              {rest.map((shot, i) => (
                <li key={shot.src} className="reveal">
                  <figure className={spread}>
                    <div className="lg:order-last">
                      <CaseStudyShot
                        shots={shots}
                        index={i + 1}
                        title={item.title}
                        width={sizes[i + 1].width}
                        height={sizes[i + 1].height}
                      />
                    </div>
                    <figcaption className="mt-3 max-w-[30rem] leading-relaxed lg:mt-0">{shot.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <nav aria-label="More case studies" className="mt-10 grid gap-4 border-t border-border pt-9 sm:grid-cols-2 md:mt-14">
          <a href={workHref(prev.slug)} className="group rounded-2xl border border-border p-5 transition hover:-translate-y-0.5 hover:border-fg/25">
            <span className="text-sm text-muted">Previous</span>
            <span className="mt-1 block text-lg font-semibold">{prev.title}</span>
          </a>
          <a href={workHref(next.slug)} className="group rounded-2xl border border-border p-5 text-right transition hover:-translate-y-0.5 hover:border-fg/25">
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              Next <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1 block text-lg font-semibold">{next.title}</span>
          </a>
        </nav>
      </div>
    </article>
  );
}

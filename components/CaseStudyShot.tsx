"use client";

import { useState } from "react";
import { ZoomIn } from "./Icons";
import { ImageZoom } from "./ImageZoom";
import { type WorkShot } from "@/content/work";
import { asset } from "@/lib/site";

/**
 * One case-study screen, uncropped. A click opens the full-screen viewer, the one
 * modal left on these pages: it is a short look that returns the reader to where
 * they were. The viewer gets every shot, so its arrows walk the whole set.
 */
export function CaseStudyShot({
  shots,
  index,
  title,
  width,
  height,
  lead = false,
}: {
  shots: WorkShot[];
  index: number;
  title: string;
  /** The file's own size in pixels. A tall one is a phone capture, and stays narrow. */
  width: number;
  height: number;
  /** The large image near the top: loaded at once, not when scrolled to. */
  lead?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const shot = shots[index];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(index)}
        aria-label={`Enlarge: ${shot.caption || title}`}
        className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-border transition-colors hover:border-fg/30 ${
          height > width ? "max-w-xs" : ""
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(`/assets/${shot.src}`)}
          alt={shot.caption || title}
          width={width}
          height={height}
          loading={lead ? "eager" : "lazy"}
          fetchPriority={lead ? "high" : "auto"}
          decoding="async"
          className="h-auto w-full"
        />
        {/* Always there on touch screens, which have no hover to reveal it. */}
        <span className="pointer-events-none absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100">
          <ZoomIn className="h-4 w-4" />
        </span>
      </button>

      {open !== null ? (
        <ImageZoom shots={shots} index={open} title={title} onIndex={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </>
  );
}

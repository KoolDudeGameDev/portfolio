"use client";

import { useLayoutEffect, useRef } from "react";

const DURATION = 900;

/**
 * Counts a figure up once as its strip arrives. The finished figure is what the
 * HTML holds, so search engines and a page without JavaScript read the real one.
 *
 * It only runs while the surrounding `.rise` entrance is still in its delay, when
 * the figure is not visible yet. On a slow phone that hydrates later, the figure
 * simply stays put: dropping a number someone is already reading back to zero is
 * worse than no motion.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const digits = value.match(/\d[\d,]*(?:\.\d+)?/)?.[0];
    if (!el || !digits || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const entrance = el.closest(".rise")?.getAnimations()[0];
    const delay = Number(entrance?.effect?.getTiming().delay ?? 0);
    if (!entrance || Number(entrance.currentTime ?? Infinity) >= delay) return;

    const target = Number(digits.replaceAll(",", ""));
    const decimals = digits.split(".")[1]?.length ?? 0;
    const show = (n: number) => {
      const text = n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: digits.includes(","),
      });
      el.textContent = value.replace(digits, text);
    };

    let frame = 0;
    const started = performance.now() + delay - Number(entrance.currentTime);
    const tick = (now: number) => {
      const t = Math.min(Math.max((now - started) / DURATION, 0), 1);
      if (t === 1) {
        el.textContent = value;
        return;
      }
      show(target * (1 - (1 - t) ** 4));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}

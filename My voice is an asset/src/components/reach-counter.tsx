"use client";

import { useEffect, useRef, useState } from "react";

type ParsedReach = {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
};

function parseReachText(text: string): ParsedReach | null {
  const match = text.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  const target = Number.parseFloat(numStr);
  if (!Number.isFinite(target)) return null;
  const decimalPart = numStr.split(".")[1];
  return {
    prefix,
    target,
    decimals: decimalPart ? decimalPart.length : 0,
    suffix,
  };
}

export function ReachCounter({ text, durationMs = 1600 }: { text: string; durationMs?: number }) {
  const parsed = parseReachText(text);
  const [displayValue, setDisplayValue] = useState<number>(() => (parsed ? 0 : 0));
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!parsed) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplayValue(parsed.target);
      setHasAnimated(true);
      return;
    }

    let rafId = 0;
    let started = false;

    const runAnimation = () => {
      if (started) return;
      started = true;
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(parsed.target * eased);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplayValue(parsed.target);
          setHasAnimated(true);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      runAnimation();
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [text, durationMs]);

  if (!parsed) {
    return <strong>{text}</strong>;
  }

  const formatted = hasAnimated
    ? parsed.target.toFixed(parsed.decimals)
    : displayValue.toFixed(parsed.decimals);

  return (
    <strong ref={ref} className="reach-counter" aria-label={text}>
      {parsed.prefix}
      <span className="reach-counter-num">{formatted}</span>
      {parsed.suffix}
    </strong>
  );
}

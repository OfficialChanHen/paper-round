"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Category } from "@/data/games";
import { art } from "@/components/section-drawings";
import { prefersReducedMotion } from "@/lib/motion";
import { ART_HEIGHT, ART_WIDTH } from "@/lib/section-art";


interface SectionArtProps {
  kind: Category;
  className?: string;
  /** Moves once when it first scrolls into view. The faint copy behind the title stays still. */
  animate?: boolean;
}

export function SectionArt({ kind, className = "", animate = false }: SectionArtProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  const Art = art[kind];

  // Lay the drawing out for the box it fills; until measured, the wide copy is cropped instead.
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || !("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(() => {
      if (svg.clientHeight) setWidth(Math.round(((ART_HEIGHT * svg.clientWidth) / svg.clientHeight) * 10) / 10);
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  // Set before paint so the drawing never shows finished and then restarts.
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!animate || !svg || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    svg.dataset.art = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      svg.dataset.art = "play";
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width ?? ART_WIDTH} ${ART_HEIGHT}`}
      preserveAspectRatio={width ? "xMinYMid meet" : "xMinYMid slice"}
      aria-hidden="true"
      focusable="false"
      data-section-art={animate ? kind : undefined}
      className={`block w-full overflow-hidden ${className}`}
    >
      <Art width={width ?? ART_WIDTH} />
    </svg>
  );
}

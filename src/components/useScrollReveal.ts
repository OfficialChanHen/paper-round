import { useLayoutEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Fades each matching element up into place the first time it scrolls into view.
 * Elements are hidden only by this script, so the page reads fine without it.
 */
export function useScrollReveal(selector: string) {
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          el.style.setProperty("--reveal-delay", `${Math.min(order++, 6) * 40}ms`);
          el.dataset.reveal = "in";
          // Hand the element back to Flip and hover styles once it has arrived.
          el.addEventListener(
            "transitionend",
            () => {
              delete el.dataset.reveal;
              el.style.removeProperty("--reveal-delay");
            },
            { once: true },
          );
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      el.dataset.reveal = "hidden";
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [selector]);
}

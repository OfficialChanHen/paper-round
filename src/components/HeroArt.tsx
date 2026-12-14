"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { RolledPaper } from "@/components/RolledPaper";
import { prefersReducedMotion } from "@/lib/motion";

const PaperScene = lazy(() => import("@/components/PaperScene"));

function supportsWebGL(): boolean {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function HeroArt({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion() || !supportsWebGL()) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => setLoad(true));
    return () => cancel(handle);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <div className="halftone-sun absolute inset-[4%]" />
      <div
        className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${ready ? "opacity-0" : "opacity-100"}`}
      >
        <div className="size-[88%] [&>svg]:size-full">
          <RolledPaper />
        </div>
      </div>
      {load && (
        <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Suspense fallback={null}>
            <PaperScene active={visible} onReady={() => setReady(true)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}

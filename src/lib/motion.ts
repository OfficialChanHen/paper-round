import type { gsap as Gsap } from "gsap";
import type { Flip as FlipPlugin } from "gsap/Flip";

export type FlipState = ReturnType<typeof FlipPlugin.getState>;

export interface Motion {
  gsap: typeof Gsap;
  Flip: typeof FlipPlugin;
}

let loading: Promise<Motion> | null = null;
let loaded: Motion | null = null;

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
}

export function loadMotion(): Promise<Motion> {
  loading ??= Promise.all([import("gsap"), import("gsap/Flip")]).then(([core, flip]) => {
    core.gsap.registerPlugin(flip.Flip);
    loaded = { gsap: core.gsap, Flip: flip.Flip };
    return loaded;
  });
  return loading;
}

export function motionIfReady(): Motion | null {
  return loaded && !prefersReducedMotion() ? loaded : null;
}

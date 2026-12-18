"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useSyncExternalStore, type MouseEvent } from "react";
import { useAppBarStyle } from "@/lib/app-mode";
import { showsAppBar } from "@/lib/daily-state";
import { prefersReducedMotion } from "@/lib/motion";
import { useDailyState } from "@/lib/store";

const hashListeners = new Set<() => void>();
const notifyHash = () => hashListeners.forEach((listener) => listener());

function subscribeHash(listener: () => void) {
  hashListeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    hashListeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const places = [
  {
    href: "/",
    label: "Today",
    icon: (
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" />
        <path d="M7 8.5 H17 M7 12 H11.5 M7 15.5 H11.5 M14 12 H17 V15.5 H14 Z" />
      </>
    ),
  },
  {
    href: "/#games",
    label: "Games",
    icon: (
      <>
        <rect x="3.5" y="4.5" width="5" height="5" rx="1" />
        <path d="M4.8 7 L5.8 8 L7.4 6" />
        <rect x="3.5" y="14.5" width="5" height="5" rx="1" />
        <path d="M11.5 7 H20.5 M11.5 17 H20.5" />
      </>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <>
        <path d="M4 7 H20 M4 17 H20" />
        <circle cx="9" cy="7" r="2.4" fill="var(--bar-fill)" />
        <circle cx="15" cy="17" r="2.4" fill="var(--bar-fill)" />
      </>
    ),
  },
  {
    href: "/about",
    label: "About",
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11 V16.5" />
        <circle cx="12" cy="7.8" r="0.4" fill="currentColor" />
      </>
    ),
  },
];

function activeIndex(pathname: string, hash: string) {
  if (pathname === "/") return hash === "#games" ? 1 : 0;
  return places.findIndex((place) => place.href === pathname);
}

/** A bottom bar for the home-screen app, which has no browser buttons to get around with. */
export function AppBar() {
  const style = useAppBarStyle();
  const saved = useDailyState();
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribeHash, () => location.hash, () => "");
  const shown = style !== null && saved !== null && showsAppBar(saved);

  // The page pads its foot so the bar never covers the last line.
  useLayoutEffect(() => {
    if (!shown) return;
    document.documentElement.dataset.appBar = style!;
    return () => {
      delete document.documentElement.dataset.appBar;
    };
  }, [shown, style]);

  if (!shown) return null;
  const active = activeIndex(pathname, hash);

  // On the front page itself, move within it instead of reloading.
  function jump(event: MouseEvent, href: string) {
    if (pathname !== "/" || !href.startsWith("/")) return;
    event.preventDefault();
    history.replaceState(null, "", href);
    notifyHash();
    const behavior = prefersReducedMotion() ? "instant" : "smooth";
    if (href === "/") window.scrollTo({ top: 0, behavior });
    else document.querySelector(href.slice(1))?.scrollIntoView({ behavior });
  }

  return (
    <nav aria-label="Quick navigation" className="app-bar" data-style={style} style={{ "--active": active } as React.CSSProperties}>
      <span aria-hidden="true" className="app-bar-lens" data-hidden={active < 0 || undefined} />
      {places.map((place, i) => (
        <Link
          key={place.href}
          href={place.href}
          aria-current={i === active ? "page" : undefined}
          onClick={(event) => (i < 2 ? jump(event, place.href) : undefined)}
          className="app-bar-item"
        >
          <span className="app-bar-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" {...stroke}>
              {place.icon}
            </svg>
          </span>
          {place.label}
        </Link>
      ))}
    </nav>
  );
}

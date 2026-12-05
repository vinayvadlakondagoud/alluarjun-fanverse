"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

interface SectionDot {
  id: string;
  label: string;
}

/** Mirrors the nine chapters rendered by src/app/page.tsx. */
const sections: SectionDot[] = [
  { id: "hero", label: "Icon Entry" },
  { id: "name-wall", label: "The Many Faces" },
  { id: "about", label: "The Rise" },
  { id: "upcoming", label: "Upcoming" },
  { id: "filmography", label: "Blockbuster Vault" },
  { id: "boxoffice", label: "Box Office" },
  { id: "awards", label: "Trophy Wall" },
  { id: "timeline", label: "Icon Journey" },
  { id: "countdown", label: "Mass Entry" },
];

/**
 * Desktop-only chapter rail.
 *
 * Mounted through `DesktopChrome`, so phones never download it — and the
 * `hidden lg:flex` class means tablets never paint it either. The tooltip and
 * dot states are pure CSS now (`group-hover` / `data-active`).
 */
export default function SectionNav() {
  const pathname = usePathname();
  const [active, setActive] = useState("hero");

  useEffect(() => {
    if (pathname !== "/") return;
    const observers: IntersectionObserver[] = [];

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { threshold: 0.3 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  // The dots track the homepage chapters; they would be dead links elsewhere.
  if (pathname !== "/") return null;

  return (
    <nav
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-3"
      aria-label="Section navigation"
    >
      {sections.map(({ id, label }) => {
        const isActive = active === id;

        return (
          <a
            key={id}
            href={`#${id}`}
            className="relative w-3 h-3 flex items-center justify-center group focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/70 focus-visible:outline-offset-4 rounded-full"
            aria-label={`Go to ${label}`}
            aria-current={isActive ? "true" : undefined}
          >
            {/* Label tooltip — shown on hover and keyboard focus */}
            <span className="absolute right-6 whitespace-nowrap font-mono text-[9px] tracking-[0.15em] text-gold/60 uppercase pointer-events-none opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0">
              {label}
            </span>

            <span
              className="aa-dot w-2 h-2 rounded-full border border-gold/30"
              data-active={isActive}
            />
            {isActive && (
              <span className="absolute w-4 h-4 rounded-full bg-gold/20 animate-[glow-ring_2s_ease-in-out_infinite]" />
            )}
          </a>
        );
      })}
    </nav>
  );
}

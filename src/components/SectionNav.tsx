"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface SectionDot {
  id: string;
  label: string;
}

const sections: SectionDot[] = [
  { id: "hero", label: "Icon Entry" },
  { id: "name-wall", label: "The Many Faces" },
  { id: "about", label: "The Rise" },
  { id: "upcoming", label: "Upcoming" },
  { id: "filmography", label: "Blockbuster Vault" },
  { id: "boxoffice", label: "Box Office" },
  { id: "quotes", label: "Interview Quotes" },
  { id: "gallery", label: "Photo Gallery" },
  { id: "awards", label: "Trophy Wall" },
  { id: "timeline", label: "Icon Journey" },
  { id: "collaborators", label: "Collaborators" },
  { id: "pushpa", label: "Pushpa Universe" },
  { id: "social", label: "Video Hub" },
  { id: "fanpulse", label: "Fan Pulse" },
  { id: "fante", label: "Fan Voices" },
  { id: "countdown", label: "Mass Entry" },
];

export default function SectionNav() {
  const [active, setActive] = useState("hero");
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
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
  }, []);

  return (
    <nav
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-3"
      aria-label="Section navigation"
    >
      {sections.map(({ id, label }) => {
        const isActive = active === id;
        const isHovered = hovered === id;

        return (
          <div key={id} className="relative flex items-center">
            {/* Label tooltip — shown on hover and keyboard focus */}
            <motion.span
              initial={false}
              animate={{
                opacity: isHovered ? 1 : 0,
                x: isHovered ? 0 : 8,
              }}
              transition={{ duration: 0.2 }}
              className="absolute right-6 whitespace-nowrap font-mono text-[9px] tracking-[0.15em] text-gold/60 uppercase pointer-events-none"
            >
              {label}
            </motion.span>

            {/* Dot */}
            <a
              href={`#${id}`}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(id)}
              onBlur={() => setHovered(null)}
              className="relative w-3 h-3 flex items-center justify-center group focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/70 focus-visible:outline-offset-4 rounded-full"
              aria-label={`Go to ${label}`}
              aria-current={isActive ? "true" : undefined}
            >
              <motion.span
                animate={{
                  scale: isActive ? 1 : 0.5,
                  backgroundColor: isActive ? "#d4a843" : "#161622",
                }}
                transition={{ duration: 0.3 }}
                className="w-2 h-2 rounded-full border border-gold/30"
              />
              {isActive && (
                <motion.span
                  layoutId="section-nav-glow"
                  className="absolute w-4 h-4 rounded-full bg-gold/20"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </a>
          </div>
        );
      })}
    </nav>
  );
}

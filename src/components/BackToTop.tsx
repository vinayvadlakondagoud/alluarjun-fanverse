"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

/** Circumference of the r=22 progress ring in the 48×48 viewBox. */
const RING = 2 * Math.PI * 22;

/**
 * Scroll-to-top affordance with a progress ring.
 *
 * Deliberately framer-free: it runs on every page and only needs two things
 * from scroll — a boolean and a number written straight to the ring's
 * `strokeDashoffset`. A `requestAnimationFrame` latch keeps a fast wheel from
 * re-rendering the component more than once per frame.
 *
 * It stays hidden through the first viewport. It used to appear after two
 * seconds regardless of position, which parked a 48px button on top of the
 * hero's scroll cue on a phone.
 */
export default function BackToTop() {
  const [shown, setShown] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let frame = 0;

    const sync = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(RING * (1 - progress));
      }
      setShown(window.scrollY > window.innerHeight * 0.8);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      className={`fixed bottom-5 right-5 md:bottom-6 md:right-6 z-50 transition-opacity duration-300 ${
        shown ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      inert={!shown}
    >
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="group relative w-12 h-12 border border-gold/20 bg-obsidian/80 backdrop-blur-sm flex items-center justify-center transition-colors duration-300 hover:border-gold/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold/60"
        aria-label="Back to top"
      >
        <svg
          aria-hidden
          className="absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 48 48"
        >
          <circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="rgba(212,168,67,0.10)"
            strokeWidth="1"
          />
          <circle
            ref={ringRef}
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="rgba(212,168,67,0.55)"
            strokeWidth="1"
            strokeDasharray={RING.toFixed(1)}
            strokeDashoffset={RING}
          />
        </svg>

        <ArrowUp
          size={16}
          className="text-gold/55 group-hover:text-gold transition-colors"
          aria-hidden
        />
      </button>
    </div>
  );
}

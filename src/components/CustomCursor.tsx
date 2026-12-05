"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Desktop-only cursor. Loaded through `DesktopChrome`, so it is never part of
 * the initial bundle and never downloaded by a phone.
 *
 * Previously driven by four framer-motion springs. Two transforms per
 * `mousemove` plus a CSS transition on the trail do the same job without a
 * per-frame JS loop or the framer runtime.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const move = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      if (trailRef.current) {
        trailRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      setIsVisible(true);
    };

    const over = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      setIsHovering(
        target.tagName === "A" ||
          target.tagName === "BUTTON" ||
          Boolean(target.closest("a")) ||
          Boolean(target.closest("button")) ||
          target.classList.contains("cursor-pointer")
      );
    };

    const hide = () => setIsVisible(false);
    const show = () => setIsVisible(true);

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    document.addEventListener("mouseleave", hide);
    document.addEventListener("mouseenter", show);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseenter", show);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none transition-opacity duration-200 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Trail cursor */}
      <div
        ref={trailRef}
        className="fixed top-0 left-0 pointer-events-none z-[99998] mix-blend-difference transition-transform duration-150 ease-out"
      >
        <div
          className={`rounded-full border transition-all duration-300 ${
            isHovering
              ? "w-12 h-12 border-gold/40 bg-gold/5"
              : "w-8 h-8 border-gold/20 bg-transparent"
          }`}
        />
      </div>

      {/* Main cursor dot + crosshair */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[99999]"
      >
        <div
          className={`rounded-full transition-all duration-200 ${
            isHovering ? "w-2 h-2 bg-gold" : "w-1.5 h-1.5 bg-gold/70"
          }`}
        />
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 w-px bg-gold/10 transition-all duration-300 ${
            isHovering ? "h-3" : "h-2"
          }`}
        />
        <div
          className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-4 w-px bg-gold/10 transition-all duration-300 ${
            isHovering ? "h-3" : "h-2"
          }`}
        />
        <div
          className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 h-px bg-gold/10 transition-all duration-300 ${
            isHovering ? "w-3" : "w-2"
          }`}
        />
        <div
          className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 h-px bg-gold/10 transition-all duration-300 ${
            isHovering ? "w-3" : "w-2"
          }`}
        />
      </div>
    </div>
  );
}

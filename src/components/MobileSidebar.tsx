"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, CloseIcon } from "./icons/UiIcons";
import { SOCIAL_ICON_BY_PLATFORM } from "./icons/SocialIcons";
import { SOCIAL_PROFILES } from "@/lib/social";
import { ALL_NAV, SECONDARY_NAV } from "@/lib/nav";

const sectionLinks = ALL_NAV;

export default function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  const close = useCallback(() => setOpen(false), []);

  // Swipe-to-close gesture
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta < -80) close(); // swipe left to close
    touchStartX.current = null;
  };

  // Escape closes; Tab is trapped inside the panel while open
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panelRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, close]);

  // Move focus into the panel on open; restore to the trigger on close
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => {
        panelRef.current
          ?.querySelector<HTMLElement>("a[href], button:not([disabled])")
          ?.focus();
      }, 80);
      return () => clearTimeout(t);
    }
    triggerRef.current?.focus();
  }, [open]);

  return (
    <>
      {/* Hamburger button — always visible on mobile/tablet */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        className="fixed top-4 left-4 z-[60] lg:hidden w-11 h-11 flex items-center justify-center bg-obsidian/80 backdrop-blur-sm border border-gold/15 text-gold/60 hover:text-gold hover:border-gold/30 transition-all duration-300 touch-manipulation"
        aria-label="Open navigation"
      >
        <MenuIcon size={18} />
      </button>

      {/* Backdrop + Sidebar. Kept mounted so the CSS transition can run both
          ways; `inert` keeps the closed drawer out of the tab order. */}
      <div
        onClick={close}
        aria-hidden="true"
        data-open={open}
        className="aa-drawer-backdrop fixed inset-0 z-[90] bg-black/75"
      />

      <nav
        ref={panelRef}
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        inert={!open}
        data-open={open}
        className="aa-drawer fixed top-0 left-0 bottom-0 z-[95] w-[300px] max-w-[85vw] bg-obsidian/98 backdrop-blur-2xl border-r border-gold/10 flex flex-col overflow-y-auto"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Decorative 3D letter blocks in background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.03]">
          <span className="absolute top-[10%] left-[10%] font-mass text-[120px] text-gold rotate-[-12deg]">A</span>
          <span className="absolute top-[30%] right-[5%] font-mass text-[100px] text-gold rotate-[8deg]">R</span>
          <span className="absolute bottom-[20%] left-[15%] font-mass text-[80px] text-gold rotate-[-5deg]">J</span>
          <span className="absolute bottom-[5%] right-[10%] font-mass text-[90px] text-gold rotate-[15deg]">U</span>
        </div>

        {/* Header */}
        <div className="relative p-6 border-b border-gold/10">
          <button
            onClick={close}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-smoke/85 hover:text-gold transition-colors touch-manipulation"
            aria-label="Close menu"
          >
            <CloseIcon size={18} />
          </button>
          <p className="font-mass text-xl tracking-[0.1em] text-gradient-gold">ALLU ARJUN</p>
          <p className="font-display text-xs italic text-gold/40 mt-1">The Icon Star</p>
        </div>

        {/* Section links */}
        <div className="relative flex-1 py-4">
          {sectionLinks.map((link, i) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));
            /* Eighteen links in one flat run is a wall. Split the bar's
               destinations from the archive so the drawer scans. */
            const startsArchive = link.href === SECONDARY_NAV[0]?.href;
            return (
              <div
                key={link.href}
                className="aa-drawer-link"
                style={{ "--aa-i": i } as React.CSSProperties}
              >
                {startsArchive && (
                  <div className="mt-3 mb-1 flex items-center gap-3 px-6">
                    <span className="h-px flex-1 bg-gold/10" />
                    <span className="font-mono text-[8px] uppercase tracking-[0.35em] text-smoke/85">
                      The archive
                    </span>
                    <span className="h-px flex-1 bg-gold/10" />
                  </div>
                )}
                <Link
                  href={link.href}
                  onClick={close}
                  className={`flex items-center gap-3 px-6 py-3 text-sm transition-all duration-300 relative ${
                    isActive
                      ? "text-gold bg-gold/5 border-l-2 border-gold"
                      : "text-smoke/75 hover:text-ivory hover:bg-ivory/3 border-l-2 border-transparent"
                  }`}
                >
                  <span className={`text-[8px] ${isActive ? "text-gold" : "text-smoke/75"}`}>
                    {link.icon}
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.15em] uppercase">
                    {link.label}
                  </span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 bg-gold rounded-full animate-pulse" />
                  )}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Social row — verified handles only, from src/lib/social.ts */}
        <div className="relative p-6 border-t border-gold/10">
          <div className="flex items-center justify-center gap-5">
            {SOCIAL_PROFILES.map((profile) => {
              const Icon = SOCIAL_ICON_BY_PLATFORM[profile.platform];
              return (
                <a
                  key={profile.platform}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${profile.platform} — ${profile.handle}`}
                  className="w-10 h-10 flex items-center justify-center text-smoke/75 hover:text-gold transition-colors duration-300 touch-manipulation"
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
          <p className="text-center font-mono text-[8px] tracking-[0.3em] text-smoke/85 mt-3 uppercase">
            Fan Tribute © 2026
          </p>
        </div>
      </nav>
    </>
  );
}

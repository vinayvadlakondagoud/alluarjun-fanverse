"use client";

import { useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon } from "./icons/UiIcons";
import { SOCIAL_ICON_BY_PLATFORM } from "./icons/SocialIcons";
import { SOCIAL_PROFILES } from "@/lib/social";
import { ALL_NAV, SECONDARY_NAV } from "@/lib/nav";
import { useHeader } from "./HeaderProvider";

const sectionLinks = ALL_NAV;

export default function MobileSidebar() {
  const { open, setOpen } = useHeader();
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  const touchStartX = useRef<number | null>(null);

  const close = useCallback(() => setOpen(false), [setOpen]);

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

  // The page behind the drawer must not scroll while it is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // A drawer left open while the window grows past `xl` would be stranded:
  // the trigger is `xl:hidden`, so there would be no visible way to close it.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const sync = () => {
      if (mq.matches) setOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [setOpen]);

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

  // Move focus into the panel on open; restore it to the header trigger on
  // close. The `wasOpen` guard matters: without it this effect focused the
  // hamburger on every page load, stealing the document's starting focus.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const t = setTimeout(() => {
        panelRef.current
          ?.querySelector<HTMLElement>("a[href], button:not([disabled])")
          ?.focus();
      }, 80);
      return () => clearTimeout(t);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      document.getElementById("aa-menu-button")?.focus();
    }
  }, [open]);

  return (
    <>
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
        className="aa-drawer fixed inset-y-0 left-0 z-[95] flex w-[300px] max-w-[85vw] flex-col overflow-y-auto overscroll-contain border-r border-gold/10 bg-obsidian/98 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl sm:w-[360px]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Decorative 3D letter blocks in background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.03]">
          <span className="absolute left-[10%] top-[10%] rotate-[-12deg] font-mass text-[120px] text-gold">A</span>
          <span className="absolute right-[5%] top-[30%] rotate-[8deg] font-mass text-[100px] text-gold">R</span>
          <span className="absolute bottom-[20%] left-[15%] rotate-[-5deg] font-mass text-[80px] text-gold">J</span>
          <span className="absolute bottom-[5%] right-[10%] rotate-[15deg] font-mass text-[90px] text-gold">U</span>
        </div>

        {/* Header — same lockup as the bar, so opening the drawer feels like
            the header expanding rather than a second, unrelated panel. */}
        <div className="relative flex items-center justify-between border-b border-gold/10 px-5 py-4">
          <Link href="/" onClick={close} className="group flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold/40 transition-colors group-hover:border-gold">
              <span className="font-mass text-base leading-none text-gold">AA</span>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-mass text-sm leading-none tracking-[0.15em] text-ivory/90">
                ALLU ARJUN
              </span>
              <span className="mt-1 block text-[8px] uppercase leading-none tracking-[0.34em] text-gold/80">
                The Icon Star
              </span>
            </span>
          </Link>
          <button
            onClick={close}
            className="-mr-2 flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center text-smoke/85 transition-colors hover:text-gold"
            aria-label="Close menu"
          >
            <CloseIcon size={18} />
          </button>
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
                  <div className="mb-1 mt-3 flex items-center gap-3 px-5">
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
                  className={`relative flex items-center gap-3 border-l-2 px-5 py-2 text-sm transition-all duration-300 ${
                    isActive
                      ? "border-gold bg-gold/5 text-gold"
                      : "border-transparent text-smoke/75 hover:bg-ivory/3 hover:text-ivory"
                  }`}
                >
                  <span className={`text-[8px] ${isActive ? "text-gold" : "text-smoke/75"}`}>
                    {link.icon}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.15em]">
                    {link.label}
                  </span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                  )}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Social row — verified handles only, from src/lib/social.ts */}
        <div className="relative border-t border-gold/10 p-4">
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
                  className="flex h-10 w-10 touch-manipulation items-center justify-center text-smoke/75 transition-colors duration-300 hover:text-gold"
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
          <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-ivory/60">
            Fan Tribute © 2026
          </p>
        </div>
      </nav>
    </>
  );
}

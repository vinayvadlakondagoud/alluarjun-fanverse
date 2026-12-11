"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "./icons/UiIcons";
import { SOCIAL_ICON_BY_PLATFORM } from "./icons/SocialIcons";
import { SOCIAL_PROFILES } from "@/lib/social";
import { PRIMARY_NAV } from "@/lib/nav";
import { useHeader } from "./HeaderProvider";

/** The logo already links home, so the bar carries the eight chapters only. */
const navLinks = PRIMARY_NAV;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { open, setOpen } = useHeader();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`aa-nav-in fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,box-shadow] duration-500 ${
        scrolled
          ? "border-b border-gold/10 bg-obsidian/95 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      {/* The resting header has no fill of its own: it sits on a scrim that
          fades out ~80 px below the bar. A background on the bar itself ended
          on a hard line where the hero art brightened underneath, which read
          as a pasted-on strip rather than a lens over the photograph. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100%+80px)] bg-gradient-to-b from-obsidian/90 via-obsidian/45 to-transparent transition-opacity duration-500 ${
          scrolled ? "opacity-0" : "opacity-100"
        }`}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* One row for everything. At xl the three groups sit in equal side
            columns so the chapter links are centred on the page, not pushed
            right by the logo's width. */}
        <div className="flex h-16 items-center justify-between gap-3 md:h-20 xl:grid xl:grid-cols-[1fr_auto_1fr]">
          {/* Left: menu trigger (phone/tablet) + wordmark */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <button
              id="aa-menu-button"
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label="Open navigation"
              className="-ml-2 flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center text-gold/80 transition-colors duration-300 hover:bg-gold/5 hover:text-gold xl:hidden"
            >
              <MenuIcon size={20} />
            </button>

            <Link
              href="/"
              onClick={(event) => {
                // On the homepage the wordmark is the replay control: jump to
                // the hero and let it welcome you again instead of reloading
                // the document (which would throw away the warmed 3D chunk).
                if (pathname !== "/") return;
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: "auto" });
                window.dispatchEvent(new Event("aa:hero-replay"));
              }}
              className="group flex min-w-0 items-center gap-2.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold/40 transition-all duration-300 group-hover:border-gold group-hover:glow-gold md:h-10 md:w-10">
                <span className="font-mass text-base leading-none text-gold md:text-lg">
                  AA
                </span>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-mass text-[11px] leading-none tracking-[0.15em] text-ivory/90 md:text-sm">
                  ALLU ARJUN
                </span>
                <span className="mt-1 block text-[7px] uppercase leading-none tracking-[0.34em] text-gold/75 md:text-[9px]">
                  The Icon Star
                </span>
              </span>
            </Link>
          </div>

          {/* Centre: desktop chapters */}
          <nav aria-label="Primary" className="hidden items-center justify-center gap-0.5 xl:flex">
            {navLinks.map((link) => {
              // Keep the parent lit on child routes (/filmography/[slug]).
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative px-3 py-2 text-[11px] font-mono uppercase tracking-[0.1em] transition-colors duration-300 ${
                    isActive ? "text-gold" : "text-smoke/75 hover:text-gold"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3 bottom-0 h-px origin-left bg-gold transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: verified socials. One Instagram icon below sm keeps the
              phone bar balanced; the full row returns from sm upward. */}
          <div className="flex items-center justify-end gap-1">
            {SOCIAL_PROFILES.slice(0, 1).map((profile) => {
              const Icon = SOCIAL_ICON_BY_PLATFORM[profile.platform];
              return (
                <a
                  key={`mobile-${profile.platform}`}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${profile.platform} — ${profile.handle}`}
                  className="flex h-10 w-10 touch-manipulation items-center justify-center text-smoke/85 transition-colors duration-300 hover:text-gold sm:hidden"
                >
                  <Icon size={17} />
                </a>
              );
            })}

            <div className="hidden items-center gap-1 sm:flex">
              {SOCIAL_PROFILES.map((profile) => {
                const Icon = SOCIAL_ICON_BY_PLATFORM[profile.platform];
                return (
                  <a
                    key={profile.platform}
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${profile.platform} — ${profile.handle}`}
                    className="flex h-9 w-9 items-center justify-center text-smoke/85 transition-colors duration-300 hover:text-gold"
                  >
                    <Icon size={14} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

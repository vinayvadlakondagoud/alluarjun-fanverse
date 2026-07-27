"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback, useRef } from "react";
import { Menu, X } from "lucide-react";
import { InstagramIcon, XIcon, YoutubeIcon, FacebookIcon } from "./icons/SocialIcons";

interface SectionLink {
  label: string;
  href: string;
  icon: string;
}

const sectionLinks: SectionLink[] = [
  { label: "Icon Entry", href: "#hero", icon: "●" },
  { label: "The Many Faces", href: "#name-wall", icon: "◆" },
  { label: "The Rise", href: "#about", icon: "▲" },
  { label: "Trophy Wall", href: "#awards", icon: "★" },
  { label: "Blockbuster Vault", href: "#filmography", icon: "■" },
  { label: "Mass Entry", href: "#countdown", icon: "●" },
  { label: "Icon Journey", href: "#timeline", icon: "◆" },
  { label: "Pushpa Universe", href: "#pushpa", icon: "▲" },
  { label: "Connect", href: "#social", icon: "★" },
];

const socialLinks = [
  { Icon: InstagramIcon, href: "https://www.instagram.com/alluarjun" },
  { Icon: YoutubeIcon, href: "https://www.youtube.com/@alluarjun" },
  { Icon: XIcon, href: "https://x.com/AlluArjun" },
  { Icon: FacebookIcon, href: "https://www.facebook.com/AlluArjun" },
];

export default function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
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

  // Track active section via IntersectionObserver
  useEffect(() => {
    const sectionIds = sectionLinks.map((l) => l.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { threshold: 0.3 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <>
      {/* Hamburger button — always visible on mobile/tablet */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className="fixed top-4 left-4 z-[60] lg:hidden w-11 h-11 flex items-center justify-center bg-obsidian/80 backdrop-blur-sm border border-gold/15 text-gold/60 hover:text-gold hover:border-gold/30 transition-all duration-300 touch-manipulation"
        aria-label="Open navigation"
      >
        <Menu size={18} />
      </button>

      {/* Backdrop + Sidebar */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
            />

            {/* Sidebar panel */}
            <motion.nav
              ref={panelRef}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed top-0 left-0 bottom-0 z-[95] w-[300px] max-w-[85vw] bg-obsidian/98 backdrop-blur-2xl border-r border-gold/10 flex flex-col overflow-y-auto"
              aria-label="Mobile navigation"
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
                  className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-smoke/40 hover:text-gold transition-colors touch-manipulation"
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
                <p className="font-mass text-xl tracking-[0.1em] text-gradient-gold">ALLU ARJUN</p>
                <p className="font-display text-xs italic text-gold/40 mt-1">The Icon Star</p>
              </div>

              {/* Section links */}
              <div className="relative flex-1 py-4">
                {sectionLinks.map((link, i) => {
                  const isActive = activeSection === link.href.replace("#", "");
                  return (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.4 }}
                      onClick={close}
                      className={`flex items-center gap-3 px-6 py-3 text-sm transition-all duration-300 relative ${
                        isActive
                          ? "text-gold bg-gold/5 border-l-2 border-gold"
                          : "text-smoke/50 hover:text-ivory hover:bg-ivory/3 border-l-2 border-transparent"
                      }`}
                    >
                      <span className={`text-[8px] ${isActive ? "text-gold" : "text-smoke/30"}`}>
                        {link.icon}
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.15em] uppercase">
                        {link.label}
                      </span>
                      {isActive && (
                        <span className="ml-auto w-1.5 h-1.5 bg-gold rounded-full animate-pulse" />
                      )}
                    </motion.a>
                  );
                })}
              </div>

              {/* Social row */}
              <div className="relative p-6 border-t border-gold/10">
                <div className="flex items-center justify-center gap-5">
                  {socialLinks.map(({ Icon, href }) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${href.replace(/https:\/\/(www\.)?/, "").split("/")[0]}`}
                      className="w-10 h-10 flex items-center justify-center text-smoke/30 hover:text-gold transition-colors duration-300 touch-manipulation"
                    >
                      <Icon size={16} />
                    </a>
                  ))}
                </div>
                <p className="text-center font-mono text-[8px] tracking-[0.3em] text-smoke/20 mt-3 uppercase">
                  Fan Tribute © 2026
                </p>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

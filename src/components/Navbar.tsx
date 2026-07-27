"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { InstagramIcon, XIcon, YoutubeIcon } from "./icons/SocialIcons";

const navLinks = [
  { label: "Home", href: "#hero" },
  { label: "The Star", href: "#about" },
  { label: "Filmography", href: "#filmography" },
  { label: "Awards", href: "#awards" },
  { label: "Timeline", href: "#timeline" },
  { label: "Upcoming", href: "#upcoming" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Theme persistence
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      setIsDark(false);
      document.documentElement.classList.add("light-theme");
    } else {
      setIsDark(true);
      document.documentElement.classList.remove("light-theme");
    }
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.remove("light-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.add("light-theme");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-obsidian/95 backdrop-blur-xl border-b border-gold/10"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <a href="#hero" className="flex items-center gap-3 group">
              <div className="w-9 h-9 md:w-10 md:h-10 border border-gold/40 flex items-center justify-center group-hover:border-gold group-hover:glow-gold transition-all duration-300">
                <span className="font-mass text-gold text-base md:text-lg leading-none">
                  AA
                </span>
              </div>
              <div className="hidden sm:block">
                <p className="font-mass text-xs md:text-sm tracking-[0.15em] text-ivory/90 leading-none">
                  ALLU ARJUN
                </p>
                <p className="text-[8px] md:text-[9px] tracking-[0.4em] text-gold/50 uppercase mt-0.5">
                  The Icon Star
                </p>
              </div>
            </a>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-3 py-2 text-[11px] font-mono tracking-[0.1em] text-smoke/50 hover:text-gold transition-colors duration-300 uppercase relative group"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-px bg-gold group-hover:w-full transition-all duration-300" />
                </a>
              ))}
            </div>

            {/* Desktop social + theme toggle */}
            <div className="hidden lg:flex items-center gap-3">
              {[
                { Icon: InstagramIcon, href: "https://www.instagram.com/alluarjun", label: "Instagram" },
                { Icon: XIcon, href: "https://x.com/AlluArjun", label: "X / Twitter" },
                { Icon: YoutubeIcon, href: "https://www.youtube.com/@alluarjun", label: "YouTube" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="text-smoke/30 hover:text-gold transition-colors duration-300"
                >
                  <Icon size={14} />
                </a>
              ))}

              {/* Divider */}
              <div className="w-px h-4 bg-gold/15" />

              {/* Theme toggle */}
              <button
                onClick={() => setIsDark(!isDark)}
                className="w-10 h-10 flex items-center justify-center text-smoke/40 hover:text-gold transition-colors duration-300 touch-manipulation"
                aria-label="Toggle theme"
              >
                <AnimatePresence mode="wait">
                  {isDark ? (
                    <motion.div
                      key="moon"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                      </svg>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="sun"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="5" />
                        <line x1="12" y1="1" x2="12" y2="3" />
                        <line x1="12" y1="21" x2="12" y2="23" />
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                        <line x1="1" y1="12" x2="3" y2="12" />
                        <line x1="21" y1="12" x2="23" y2="12" />
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                      </svg>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>
      </motion.nav>
    </>
  );
}

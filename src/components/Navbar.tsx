"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { InstagramIcon, XIcon, YoutubeIcon } from "./icons/SocialIcons";
import { PRIMARY_NAV } from "@/lib/nav";

/** The logo already links home, so the bar carries the eight chapters only. */
const navLinks = PRIMARY_NAV;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* pl-11 on mobile keeps the wordmark clear of the fixed hamburger
            button (44px wide at left:16px). */}
        <div className="flex items-center justify-between h-16 md:h-20 pl-11 lg:pl-0">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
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
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              // Keep the parent lit on child routes (/filmography/[slug]).
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-2 text-[11px] font-mono tracking-[0.1em] uppercase relative group transition-colors duration-300 ${
                    isActive ? "text-gold" : "text-smoke/50 hover:text-gold"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute bottom-0 left-0 h-px bg-gold transition-all duration-300 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Desktop social links */}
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
                className="w-8 h-8 flex items-center justify-center text-smoke/40 hover:text-gold transition-colors duration-300"
              >
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}

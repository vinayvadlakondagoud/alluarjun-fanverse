"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { InstagramIcon, XIcon, YoutubeIcon } from "./icons/SocialIcons";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/lib/nav";

export default function Footer() {
  const footerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(footerRef, { once: true, margin: "-50px" });

  return (
    <footer
      ref={footerRef}
      className="relative bg-obsidian border-t border-charcoal overflow-hidden"
      style={{ perspective: "1200px" }}
    >
      {/* Top 3D divider */}
      <div className="divider-3d" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 border border-gold/40 flex items-center justify-center border-3d-glow">
                  <span className="font-heading text-gold text-lg font-bold">
                    AA
                  </span>
                </div>
                <div>
                  <p className="font-heading text-sm tracking-[0.3em] text-ivory/90">
                    ALLU ARJUN
                  </p>
                  <p className="text-[9px] tracking-[0.4em] text-gold/80 uppercase">
                    The Icon Star
                  </p>
                </div>
              </div>
              <p className="text-sm text-smoke/90 leading-relaxed mt-4 max-w-xs">
                A tribute to the cinematic journey of India&apos;s Icon Star — celebrating
                two decades of excellence, {FILM_COUNT} films, {AWARD_COUNT} awards, and an
                enduring legacy in Indian cinema.
              </p>
            </div>

            <div className="md:col-span-1">
              <h4 className="font-heading text-sm tracking-[0.2em] text-ivory/70 uppercase mb-4">
                Quick Links
              </h4>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                {[...PRIMARY_NAV, ...SECONDARY_NAV].map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-smoke/90 hover:text-gold transition-colors duration-300 font-body"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-heading text-sm tracking-[0.2em] text-ivory/70 uppercase mb-4">
                Follow the Star
              </h4>
              <div className="flex gap-3">
                {[
                  { icon: InstagramIcon, href: "https://www.instagram.com/alluarjun", label: "Instagram" },
                  { icon: XIcon, href: "https://x.com/AlluArjun", label: "X / Twitter" },
                  { icon: YoutubeIcon, href: "https://www.youtube.com/@alluarjun", label: "YouTube" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 border border-charcoal flex items-center justify-center text-smoke/70 hover:border-gold/30 hover:text-gold hover:glow-gold transition-all duration-300 border-3d"
                    aria-label={label}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
              <p className="text-[10px] text-smoke/90 mt-4 font-mono leading-relaxed">
                <span className="text-gold/80 uppercase tracking-wider text-[8px] block mb-1">Disclaimer</span>
                This is an unofficial fan tribute. Not affiliated with Allu Arjun,
                his management or any production house. All images and trademarks
                belong to their respective owners.{" "}
                <Link
                  href="/privacy"
                  className="text-gold/85 underline decoration-gold/30 underline-offset-2 transition-colors hover:text-gold"
                >
                  Privacy &amp; full disclaimer
                </Link>
              </p>
            </div>
          </div>

          <div className="border-t border-charcoal pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-smoke/90 font-mono tracking-wide">
              &copy; 2026 — Fan Tribute to Allu Arjun.
            </p>
            <p className="text-[11px] text-smoke/90 font-mono tracking-wide flex items-center gap-1.5">
              Made with <Heart size={10} className="text-gold/40" /> for the fans
            </p>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

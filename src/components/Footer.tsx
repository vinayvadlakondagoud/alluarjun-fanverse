"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Heart } from "lucide-react";
import { InstagramIcon, XIcon, YoutubeIcon } from "./icons/SocialIcons";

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
                  <p className="text-[9px] tracking-[0.4em] text-gold/50 uppercase">
                    The Icon Star
                  </p>
                </div>
              </div>
              <p className="text-sm text-smoke/40 leading-relaxed mt-4 max-w-xs">
                A tribute to the cinematic journey of India&apos;s Icon Star — celebrating
                two decades of excellence, 21 films, 50+ awards, and an enduring legacy in Indian cinema.
              </p>
            </div>

            <div>
              <h4 className="font-heading text-sm tracking-[0.2em] text-ivory/70 uppercase mb-4">
                Quick Links
              </h4>
              <ul className="space-y-2.5">
                {[
                  { label: "Home", href: "#hero" },
                  { label: "The Star", href: "#about" },
                  { label: "Filmography", href: "#filmography" },
                  { label: "Awards", href: "#awards" },
                  { label: "Timeline", href: "#timeline" },
                  { label: "Upcoming", href: "#upcoming" },
                ].map(({ label, href }) => (
                    <li key={label}>
                      <a
                        href={href}
                        className="text-sm text-smoke/40 hover:text-gold transition-colors duration-300 font-body"
                      >
                        {label}
                      </a>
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
                    className="w-10 h-10 border border-charcoal flex items-center justify-center text-smoke/40 hover:border-gold/30 hover:text-gold hover:glow-gold transition-all duration-300 border-3d"
                    aria-label={label}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
              <p className="text-[10px] text-smoke/30 mt-4 font-mono leading-relaxed">
                <span className="text-gold/40 uppercase tracking-wider text-[8px] block mb-1">Disclaimer</span>
                This is an unofficial fan tribute website. Not affiliated with Allu Arjun, his management, production houses, or any associated entities. All images, trademarks, and content belong to their respective owners. Built purely out of admiration and respect for the Icon Star.
              </p>
            </div>
          </div>

          <div className="border-t border-charcoal pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-smoke/30 font-mono tracking-wide">
              &copy; 2026 — Fan Tribute to Allu Arjun. All rights reserved.
            </p>
            <p className="text-[11px] text-smoke/30 font-mono tracking-wide flex items-center gap-1.5">
              Made with <Heart size={10} className="text-gold/40" /> for the fans
            </p>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

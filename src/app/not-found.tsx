"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-obsidian bg-grain flex items-center justify-center relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-gold/3 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-ember/3 blur-[120px] pointer-events-none" />

      {/* Ghost 404 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <span className="font-mass text-[25vw] text-ivory/[0.02] leading-none">404</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-center px-6 max-w-lg"
      >
        {/* Gold accent line */}
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent mx-auto mb-8" />

        <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">
          Error
        </span>

        <h1 className="font-mass text-6xl md:text-8xl tracking-wide uppercase text-ivory text-embossed mb-4">
          4<span className="text-gradient-gold glow-gold-text">0</span>4
        </h1>

        <p className="font-display italic text-lg md:text-xl text-gold/60 mb-3">
          Page Not Found
        </p>

        <p className="font-body text-smoke/50 text-sm leading-relaxed mb-10">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          <br />
          Let&apos;s get you back to the Icon Star&apos;s world.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 border border-gold/30 text-gold/80 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-gold/50 hover:text-gold hover:bg-gold/5 transition-all duration-300"
          >
            <Home size={14} />
            Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-6 py-3 border border-charcoal text-smoke/50 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-gold/20 hover:text-smoke transition-all duration-300"
          >
            <ArrowLeft size={14} />
            Go Back
          </button>
        </div>

        {/* Decorative corners */}
        <div className="absolute -top-4 -left-4 w-8 h-8 border-t border-l border-gold/15" />
        <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b border-r border-gold/15" />
      </motion.div>
    </div>
  );
}

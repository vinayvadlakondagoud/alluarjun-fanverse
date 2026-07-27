"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2, duration: 0.5 }}
      className="fixed bottom-6 right-6 z-50"
    >
      <button
        onClick={handleClick}
        className="group relative w-12 h-12 border border-gold/20 bg-obsidian/80 backdrop-blur-sm flex items-center justify-center hover:border-gold/40 hover:glow-gold transition-all duration-500"
        aria-label="Back to top"
      >
        {/* Progress ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="rgba(212,168,67,0.1)"
            strokeWidth="1"
          />
          <motion.circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="rgba(212,168,67,0.5)"
            strokeWidth="1"
            strokeDasharray="138.2"
            style={{ strokeDashoffset: scaleY }}
          />
        </svg>

        <ArrowUp
          size={16}
          className="text-gold/50 group-hover:text-gold transition-colors"
        />
      </button>
    </motion.div>
  );
}

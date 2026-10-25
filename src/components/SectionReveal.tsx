"use client";

import { motion, useInView } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export default function SectionReveal({
  children,
  className,
  delay = 0,
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.08 });

  return (
    <div ref={ref} className={`relative ${className ?? ""}`}>
      {/* Gold scanline sweep on entry */}
      <motion.div
        className="absolute inset-0 z-10 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay, duration: 0.3 }}
      >
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-gold/[0.07] to-transparent"
          initial={{ y: "-100%" }}
          animate={isInView ? { y: "100%" } : { y: "-100%" }}
          transition={{
            delay,
            duration: 1.2,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </motion.div>

      {/* Content fade-in */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{
          delay: delay + 0.15,
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

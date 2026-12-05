"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

export default function SectionDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <div ref={ref} className="relative py-6 flex items-center justify-center overflow-hidden">
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : {}}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[220px] h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"
      />
      <motion.div
        initial={{ scale: 0, rotate: 45 }}
        animate={isInView ? { scale: 1, rotate: 45 } : {}}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="absolute w-2.5 h-2.5 bg-gold/40"
        style={{ clipPath: "polygon(50% 0%, 100% 35%, 80% 100%, 20% 100%, 0% 35%)" }}
      />
    </div>
  );
}

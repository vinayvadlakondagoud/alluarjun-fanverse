"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";

export default function KineticText({
  text = "THE ICON STAR PRESENTS",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const letters = text.split("");

  return (
    <div
      ref={ref}
      className={`flex items-center justify-center overflow-hidden ${className}`}
      aria-label={text}
    >
      {letters.map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          initial={{ rotateX: -90, opacity: 0 }}
          animate={isInView ? { rotateX: 0, opacity: 1 } : {}}
          transition={{
            duration: 0.5,
            delay: i * 0.05,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={`inline-block font-mono text-[9px] md:text-[11px] tracking-[0.4em] uppercase ${
            char === " "
              ? "w-2 md:w-3"
              : "text-gradient-gold"
          }`}
          style={{ perspective: "400px" }}
        >
          {char === " " ? "" : char}
        </motion.span>
      ))}
    </div>
  );
}

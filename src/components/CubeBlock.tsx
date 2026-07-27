"use client";

import { motion } from "framer-motion";

interface CubeBlockProps {
  faces: { front: string; right: string; back: string; left: string };
  size?: number;
  label?: string;
  delay?: number;
}

export default function CubeBlock({ faces, size = 100, label, delay = 0 }: CubeBlockProps) {
  const half = size / 2;

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: -15, scale: 0.9 }}
      whileInView={{ opacity: 1, rotateY: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ rotateY: 90 }}
      className="flex flex-col items-center gap-3"
      style={{ perspective: "600px" }}
    >
      <div
        className="relative"
        style={{ width: size, height: size, transformStyle: "preserve-3d" }}
      >
        {/* Front */}
        <div
          className="absolute flex items-center justify-center border border-gold/20 bg-onyx/70"
          style={{
            width: size,
            height: size,
            transform: `translateZ(${half}px)`,
            backfaceVisibility: "hidden",
          }}
        >
          <span className="font-mass text-2xl text-gradient-gold">{faces.front}</span>
        </div>
        {/* Right */}
        <div
          className="absolute flex items-center justify-center border border-gold/20 bg-onyx/70"
          style={{
            width: size,
            height: size,
            transform: `rotateY(90deg) translateZ(${half}px)`,
            backfaceVisibility: "hidden",
          }}
        >
          <span className="font-mass text-lg text-smoke/60">{faces.right}</span>
        </div>
        {/* Back */}
        <div
          className="absolute flex items-center justify-center border border-gold/20 bg-onyx/70"
          style={{
            width: size,
            height: size,
            transform: `rotateY(180deg) translateZ(${half}px)`,
            backfaceVisibility: "hidden",
          }}
        >
          <span className="font-mass text-lg text-smoke/60">{faces.back}</span>
        </div>
        {/* Left */}
        <div
          className="absolute flex items-center justify-center border border-gold/20 bg-onyx/70"
          style={{
            width: size,
            height: size,
            transform: `rotateY(-90deg) translateZ(${half}px)`,
            backfaceVisibility: "hidden",
          }}
        >
          <span className="font-mass text-lg text-smoke/60">{faces.left}</span>
        </div>
      </div>
      {label && (
        <span className="font-mono text-[9px] tracking-[0.2em] text-smoke/30 uppercase">
          {label}
        </span>
      )}
    </motion.div>
  );
}

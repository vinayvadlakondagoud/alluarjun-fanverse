"use client";

import { motion, useInView } from "framer-motion";
import { useRef, type ReactNode } from "react";

type Direction = "up" | "down" | "left" | "right" | "scale" | "fade";

interface ScrollRevealProps {
  children: ReactNode;
  direction?: Direction;
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
  once?: boolean;
  amount?: number;
}

const directionOffset = (dir: Direction, dist: number) => {
  switch (dir) {
    case "up":    return { y: dist };
    case "down":  return { y: -dist };
    case "left":  return { x: dist };
    case "right": return { x: -dist };
    case "scale": return { scale: 0.92 };
    case "fade":  return {};
  }
};

export default function ScrollReveal({
  children,
  direction = "up",
  delay = 0,
  duration,
  distance = 60,
  className,
  once = true,
  amount = 0.2,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, ...directionOffset(direction, distance) }}
      animate={
        isInView
          ? { opacity: 1, x: 0, y: 0, scale: 1 }
          : { opacity: 0, ...directionOffset(direction, distance) }
      }
      transition={
        duration
          ? { type: "tween", duration, delay }
          : { type: "spring", damping: 24, stiffness: 100, delay }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

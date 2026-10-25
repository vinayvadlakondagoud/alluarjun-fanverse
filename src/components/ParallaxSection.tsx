"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface ParallaxSectionProps {
  children: ReactNode;
  className?: string;
  speed?: number;
  direction?: "vertical" | "horizontal";
  overflow?: boolean;
}

export default function ParallaxSection({
  children,
  className,
  speed = 0.15,
  direction = "vertical",
  overflow = true,
}: ParallaxSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const range = speed * 100;
  // The transform is identical for both axes; only the style key changes.
  // Calling the hook inside a ternary (as this once did) breaks hook order.
  const transform = useTransform(
    scrollYProgress,
    [0, 1],
    [`${range}%`, `${-range}%`]
  );

  const style =
    direction === "vertical"
      ? { y: transform }
      : { x: transform };

  return (
    <div
      ref={ref}
      className={className}
      style={{ overflow: overflow ? "hidden" : "visible" }}
    >
      <motion.div style={style}>
        {children}
      </motion.div>
    </div>
  );
}

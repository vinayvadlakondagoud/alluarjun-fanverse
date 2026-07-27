"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Honors the OS-level `prefers-reduced-motion` setting for every
 * framer-motion animation in the tree (transform/opacity tweens are
 * JS-driven, so the global CSS kill-switch alone can't reach them).
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Route-enter fade + one-shot gold hairline.
 *
 * This used to be `AnimatePresence` + `motion.div`, which meant framer-motion
 * was in the initial bundle of every route (including `/privacy`, which has no
 * interactive content at all). The `key={pathname}` remount replays the CSS
 * animation on navigation, which is the same effect for zero JS.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="aa-page-in">
      <div className="aa-page-scanline" aria-hidden="true" />
      {children}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

/**
 * Subscribe to a CSS media query.
 *
 * Starts `false` on the server and on the first client render, then resolves in
 * an effect. That is deliberate: it means a component gated on this hook never
 * mounts (and never fetches its lazy chunk) until the browser has confirmed the
 * query. Phones therefore do not download the WebGL scenes or the desktop-only
 * cursor effects at all.
 *
 * The trade-off is one extra render after hydration. For a decorative subtree
 * that is the right trade — the alternative is shipping a 595 KB three.js chunk
 * to a phone so it can decide not to use it.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatches(mq.matches);

    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [query]);

  return matches;
}

/** Everything below is a desktop interaction and should not exist on touch. */
export const FINE_POINTER = "(pointer: fine)";

/** The breakpoint where the hero and chapter headings switch to WebGL. */
export const WEBGL_QUERY = "(min-width: 768px) and (pointer: fine)";

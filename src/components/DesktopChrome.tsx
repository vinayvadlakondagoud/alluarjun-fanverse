"use client";

import dynamic from "next/dynamic";
import { useMediaQuery, FINE_POINTER } from "@/lib/useMediaQuery";

/**
 * The decorative desktop layer: custom cursor, cursor glow and the chapter
 * rail.
 *
 * Every one of these already bailed out on a touch device at runtime, but they
 * were still bundled, parsed and hydrated on every phone. Loading them through
 * `next/dynamic` puts them in their own chunks, and the media-query gate means
 * a phone never requests those chunks at all.
 *
 * The gold scanline used to live here. It was a full-viewport horizontal rule
 * that swept down the page on every scroll; on a long editorial page it read as
 * a rendering artefact rather than a flourish, so it was removed outright
 * instead of being restyled.
 */
const CustomCursor = dynamic(() => import("./CustomCursor"), { ssr: false });
const CursorGlow = dynamic(() => import("./CursorGlow"), { ssr: false });
const SectionNav = dynamic(() => import("./SectionNav"), { ssr: false });

export default function DesktopChrome() {
  const finePointer = useMediaQuery(FINE_POINTER);

  if (!finePointer) return null;

  return (
    <>
      <CustomCursor />
      <CursorGlow />
      <SectionNav />
    </>
  );
}

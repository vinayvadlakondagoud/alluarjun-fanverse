import { Star, Film, Award, Flame, Rocket } from "lucide-react";
import type { TimelineIcon } from "@/data/timeline";

/** Icon-key -> glyph map so the data layer can stay framework-free. */
const GLYPHS = {
  star: Star,
  film: Film,
  award: Award,
  flame: Flame,
  rocket: Rocket,
} as const;

export default function TimelineGlyph({
  name,
  size = 12,
  className,
}: {
  name: TimelineIcon;
  size?: number;
  className?: string;
}) {
  const Icon = GLYPHS[name] ?? Star;
  return <Icon size={size} className={className} aria-hidden />;
}

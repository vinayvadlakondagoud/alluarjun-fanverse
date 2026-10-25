import {
  Trophy,
  Award,
  Medal,
  Star,
  Sparkles,
  Crown,
  BadgeCheck,
} from "lucide-react";
import type { AwardIcon } from "@/data/awards";

/** Icon-key -> glyph map so the data layer can stay framework-free. */
const GLYPHS = {
  trophy: Trophy,
  award: Award,
  medal: Medal,
  star: Star,
  sparkles: Sparkles,
  crown: Crown,
  badge: BadgeCheck,
} as const;

export default function AwardGlyph({
  name,
  size = 15,
  className,
}: {
  name: AwardIcon;
  size?: number;
  className?: string;
}) {
  const Icon = GLYPHS[name] ?? Trophy;
  return <Icon size={size} className={className} aria-hidden />;
}

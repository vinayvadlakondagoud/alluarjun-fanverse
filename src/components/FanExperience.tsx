"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { Users, Sparkles, Camera, Music, Palette } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Fan Wall",
    description: "Share your tribute to the Icon Star. Write messages, express your love, and see what fans worldwide are saying.",
    href: "/fan-wall",
    gradient: "from-gold/20 via-amber-900/10 to-transparent",
    iconColor: "text-gold",
  },
  {
    icon: Sparkles,
    title: "Character Quiz",
    description: "Which Allu Arjun character matches your personality? Take the quiz and discover your inner Pushpa, Arya, or Lucky.",
    href: "/quiz",
    gradient: "from-rose-500/10 via-pink-900/10 to-transparent",
    iconColor: "text-rose-400",
  },
  {
    icon: Camera,
    title: "AR Poster Experience",
    description: "Point your camera, choose a poster frame, and capture yourself with the Icon Star's iconic movie posters.",
    href: "/ar-experience",
    gradient: "from-violet-500/10 via-purple-900/10 to-transparent",
    iconColor: "text-violet-400",
  },
  {
    icon: Music,
    title: "Soundtracks",
    description: "Relive the magic of DSP, Thaman S, and Keeravani's greatest compositions across two decades of cinema.",
    href: "/soundtrack",
    gradient: "from-emerald-500/10 via-teal-900/10 to-transparent",
    iconColor: "text-emerald-400",
  },
  {
    icon: Palette,
    title: "Fan Art Gallery",
    description: "A curated gallery of fan art — paintings, sketches, digital art, and murals celebrating the Icon Star.",
    href: "/fan-art",
    gradient: "from-sky-500/10 via-blue-900/10 to-transparent",
    iconColor: "text-sky-400",
  },
];

export default function FanExperience() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section ref={ref} className="relative py-24 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="font-mono text-[10px] tracking-[0.4em] text-gold/80 uppercase block mb-3">
            Interactive
          </span>
          <h2 className="font-mass text-4xl sm:text-5xl md:text-6xl tracking-tight text-ivory">
            FAN <span className="text-gold">EXPERIENCE</span>
          </h2>
          <p className="mt-4 font-mono text-xs sm:text-sm text-smoke/75 max-w-lg mx-auto">
            More than a tribute — immerse yourself in the world of Allu Arjun
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.6,
                  delay: i * 0.08,
                  type: "spring",
                  damping: 20,
                  stiffness: 100,
                }}
              >
                <Link
                  href={feature.href}
                  className="group block relative h-full rounded-xl border border-charcoal/60 bg-onyx/50 p-6 md:p-7 transition-all duration-500 hover:border-gold/20 hover:bg-onyx/80 hover:shadow-[0_0_40px_rgba(212,168,67,0.06)] overflow-hidden"
                >
                  {/* Gradient bg on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                  <div className="relative z-10">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-lg bg-charcoal/50 flex items-center justify-center mb-4 ${feature.iconColor} group-hover:scale-110 transition-transform duration-300`}>
                      <Icon size={20} />
                    </div>

                    {/* Title */}
                    <h3 className="font-mass text-lg text-ivory group-hover:text-gold transition-colors duration-300 mb-2">
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p className="font-body text-sm text-smoke/75 leading-relaxed mb-4">
                      {feature.description}
                    </p>

                    {/* CTA */}
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-gold/75 group-hover:text-gold transition-colors duration-300">
                      Explore
                      <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                    </span>
                  </div>

                  {/* Corner accent */}
                  <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-gold/[0.03] to-transparent pointer-events-none rounded-tr-xl" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

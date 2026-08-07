"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import ChapterKicker from "./ChapterKicker";

interface InterviewQuote {
  quote: string;
  source: string;
  date: string;
}

/**
 * Paraphrased sentiments drawn from themes Allu Arjun has spoken about
 * publicly over the years. These are fan-written paraphrases, not verbatim
 * quotes, and are labeled as such in the UI.
 */
const quotes: InterviewQuote[] = [
  {
    quote: "I don't want to be compared with anyone. I want to create my own identity. That's why I keep reinventing myself with every film.",
    source: "On carving his own path",
    date: "Paraphrased",
  },
  {
    quote: "Dancing is not just a part of my films — it's a part of who I am. I grew up watching my uncle Chiranjeevi, and I knew I had to bring something different to the stage.",
    source: "On dance and legacy",
    date: "Paraphrased",
  },
  {
    quote: "When Sukumar narrated Pushpa, I knew this was not a regular hero role. He wanted me to look raw, rugged, and real. That excited me as an actor.",
    source: "On becoming Pushpa Raj",
    date: "Paraphrased",
  },
  {
    quote: "Pan-Indian cinema is not a new concept for me. I always believed that good cinema transcends language barriers. Pushpa just proved that.",
    source: "On pan-Indian cinema",
    date: "Paraphrased",
  },
  {
    quote: "My father Allu Aravind taught me that consistency is everything. You don't become a star overnight — you become one film by film, year by year.",
    source: "On consistency",
    date: "Paraphrased",
  },
  {
    quote: "I am very picky about my scripts. I'd rather do two films a year that I truly believe in, than four films that are forgettable.",
    source: "On choosing scripts",
    date: "Paraphrased",
  },
  {
    quote: "National Film Award is not just mine — it belongs to Sukumar, the entire Pushpa team, and every fan who believed in the character of Pushpa Raj.",
    source: "On the National Award",
    date: "Paraphrased",
  },
  {
    quote: "I want people to remember me not just for my films, but for the kind of person I am. Cinema is temporary, but character is forever.",
    source: "On legacy",
    date: "Paraphrased",
  },
  {
    quote: "The day I stop feeling nervous before a film's release is the day I should retire. That nervousness means I still care.",
    source: "On staying hungry",
    date: "Paraphrased",
  },
];

export default function InterviewQuotes() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % quotes.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + quotes.length) % quotes.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [isPaused, next]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  const q = quotes[current];

  return (
    <section
      ref={sectionRef}
      id="quotes"
      className="relative py-20 md:py-28 bg-onyx bg-grain overflow-hidden"
    >
      <ChapterKicker chapter="07" title="The Voice" ghost="9" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gold/[0.03] blur-[250px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">
            In His Own Words
          </span>
          <h2 className="font-mass text-4xl md:text-6xl tracking-wide uppercase text-ivory text-embossed">
            IN HIS <span className="text-gradient-gold glow-gold-text">SPIRIT</span>
          </h2>
          <p className="font-mono text-[9px] tracking-[0.25em] text-smoke/40 uppercase mt-4">
            Fan-written paraphrases of themes he has spoken about — not verbatim quotes
          </p>
        </motion.div>

        {/* Quote card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative"
        >
          {/* 3D shadow */}
          <div className="absolute inset-0 translate-y-1 bg-charcoal/30" />

          <div className="relative border border-gold/15 bg-charcoal/30 backdrop-blur-sm p-8 md:p-12">
            {/* Quote icon */}
            <Quote size={36} className="text-gold/15 mb-6" />

            {/* Quote text */}
            <div className="relative min-h-[10rem] md:min-h-[9rem]">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={current}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                  className="font-display italic text-lg md:text-2xl text-ivory/80 leading-relaxed mb-8"
                >
                  &ldquo;{q.quote}&rdquo;
                </motion.blockquote>
              </AnimatePresence>
            </div>

            {/* Source */}
            <div className="flex items-center justify-between">
              <div>
                <motion.p
                  key={`source-${current}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-mono text-[10px] tracking-[0.2em] text-gold/60 uppercase"
                >
                  {q.source}
                </motion.p>
                <motion.p
                  key={`date-${current}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-mono text-[9px] text-smoke/30 mt-1"
                >
                  {q.date}
                </motion.p>
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-3">
                <button
                  onClick={prev}
                  aria-label="Previous quote"
                  className="w-10 h-10 flex items-center justify-center border border-charcoal text-smoke/40 hover:border-gold/30 hover:text-gold transition-all duration-300 touch-manipulation"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="font-mono text-[9px] text-smoke/30 tabular-nums">
                  {String(current + 1).padStart(2, "0")} / {String(quotes.length).padStart(2, "0")}
                </span>
                <button
                  onClick={next}
                  aria-label="Next quote"
                  className="w-10 h-10 flex items-center justify-center border border-charcoal text-smoke/40 hover:border-gold/30 hover:text-gold transition-all duration-300 touch-manipulation"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Progress dots */}
            <div className="flex justify-center gap-2 mt-8">
              {quotes.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to quote ${i + 1}`}
                  aria-current={i === current}
                  className={`h-2 min-w-[8px] rounded-full transition-all duration-300 ${
                    i === current ? "w-7 bg-gold" : "w-2 bg-charcoal hover:bg-smoke/30"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Corner accents */}
          <div className="absolute -top-2 -left-2 w-6 h-6 border-t border-l border-gold/20" />
          <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b border-r border-gold/20" />
        </motion.div>
      </div>
    </section>
  );
}

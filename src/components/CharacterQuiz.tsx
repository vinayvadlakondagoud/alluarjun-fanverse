"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Share2, Copy, Check, Trophy, Sparkles, ChevronRight, History } from "lucide-react";

/* ═══════════════════════════════════════════════════════════
   QUIZ DATA
   ═══════════════════════════════════════════════════════════ */

interface Answer {
  text: string;
  weights: Record<string, number>;
}

interface Question {
  id: number;
  question: string;
  answers: Answer[];
}

type CharacterId = "pushpa" | "bantu" | "lucky" | "arya" | "cable" | "bunny";

interface Character {
  id: CharacterId;
  name: string;
  film: string;
  description: string;
  traits: string[];
  gradient: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
}

const questions: Question[] = [
  {
    id: 1,
    question: "Your ideal weekend involves...",
    answers: [
      { text: "Hiking a mountain trail at sunrise", weights: { pushpa: 3, cable: 2, bunny: 1 } },
      { text: "Lounging by the pool with good music", weights: { lucky: 3, bantu: 1, arya: 1 } },
      { text: "Hitting the dance floor with friends", weights: { lucky: 3, bantu: 2, bunny: 1 } },
      { text: "Cooking a feast for family", weights: { bantu: 3, arya: 2, cable: 1 } },
    ],
  },
  {
    id: 2,
    question: "At a party, you're the one who...",
    answers: [
      { text: "Breaks into dance and owns the floor", weights: { lucky: 3, bantu: 2, pushpa: 1 } },
      { text: "Observes everyone from a quiet corner", weights: { pushpa: 2, bunny: 2, arya: 1 } },
      { text: "Charms everyone with effortless conversation", weights: { bantu: 3, lucky: 2, arya: 1 } },
      { text: "Takes charge of the playlist and vibe", weights: { bunny: 3, pushpa: 1, lucky: 1 } },
    ],
  },
  {
    id: 3,
    question: "Your greatest strength is...",
    answers: [
      { text: "Unwavering loyalty to those I love", weights: { pushpa: 3, cable: 2, bantu: 1 } },
      { text: "Fearless courage when things get tough", weights: { pushpa: 2, cable: 2, bunny: 2 } },
      { text: "Quick wit and a sharp tongue", weights: { bantu: 3, lucky: 2, bunny: 1 } },
      { text: "Irresistible style and charisma", weights: { lucky: 3, bantu: 2, bunny: 1 } },
    ],
  },
  {
    id: 4,
    question: "When faced with a challenge, you...",
    answers: [
      { text: "Fight head-on — no backing down", weights: { pushpa: 3, bunny: 2, cable: 1 } },
      { text: "Talk your way through it with charm", weights: { bantu: 3, lucky: 2, arya: 1 } },
      { text: "Step back and strategize carefully", weights: { bunny: 2, pushpa: 1, cable: 2 } },
      { text: "Adapt on the fly — always stay fluid", weights: { lucky: 2, bantu: 1, bunny: 2 } },
    ],
  },
  {
    id: 5,
    question: "Your dream vacation is...",
    answers: [
      { text: "Trekking through rugged mountain terrain", weights: { pushpa: 3, cable: 2, bunny: 1 } },
      { text: "A luxurious beachside resort", weights: { lucky: 3, bantu: 1, arya: 2 } },
      { text: "Exploring a vibrant, bustling city", weights: { bantu: 2, bunny: 2, lucky: 1 } },
      { text: "A spontaneous road trip to nowhere", weights: { bunny: 3, arya: 2, pushpa: 1 } },
    ],
  },
  {
    id: 6,
    question: "Your friends describe you as...",
    answers: [
      { text: "Passionate and deeply emotional", weights: { arya: 3, pushpa: 2, bantu: 1 } },
      { text: "Quietly intense but warm inside", weights: { pushpa: 2, cable: 2, arya: 1 } },
      { text: "The life of the party — always fun", weights: { lucky: 3, bantu: 2, bunny: 1 } },
      { text: "Bold, unapologetic, and magnetic", weights: { bunny: 3, pushpa: 1, lucky: 1 } },
    ],
  },
  {
    id: 7,
    question: "You value most...",
    answers: [
      { text: "Family — they are everything", weights: { bantu: 3, pushpa: 2, cable: 1 } },
      { text: "Ambition — I want to conquer the world", weights: { bunny: 3, pushpa: 1, lucky: 1 } },
      { text: "Freedom — I live life on my own terms", weights: { bunny: 2, lucky: 3, arya: 1 } },
      { text: "Justice — I can't stand unfairness", weights: { cable: 3, pushpa: 2, arya: 1 } },
    ],
  },
  {
    id: 8,
    question: "Your fashion style is...",
    answers: [
      { text: "Rugged, raw, and effortlessly cool", weights: { pushpa: 3, bunny: 2, cable: 1 } },
      { text: "Sharp, tailored, always on point", weights: { bantu: 3, lucky: 2, bunny: 1 } },
      { text: "Streetwear — comfortable and trendy", weights: { lucky: 2, bunny: 2, pushpa: 1 } },
      { text: "Classic and timeless elegance", weights: { arya: 3, bantu: 1, cable: 1 } },
    ],
  },
  {
    id: 9,
    question: "In a team, you're always...",
    answers: [
      { text: "The leader — everyone looks to me", weights: { pushpa: 3, bunny: 2, lucky: 1 } },
      { text: "The mediator — keeping the peace", weights: { arya: 2, bantu: 2, cable: 2 } },
      { text: "The creative spark — generating ideas", weights: { bunny: 2, lucky: 2, bantu: 1 } },
      { text: "The performer — stealing the spotlight", weights: { lucky: 3, bantu: 2, pushpa: 1 } },
    ],
  },
  {
    id: 10,
    question: "Your life motto is...",
    answers: [
      { text: "Never give up — fight till the end", weights: { pushpa: 3, cable: 2, bunny: 1 } },
      { text: "Live free, die young", weights: { bunny: 3, lucky: 2, pushpa: 1 } },
      { text: "Family first, always and forever", weights: { bantu: 3, cable: 2, arya: 1 } },
      { text: "Stay humble, stay hungry", weights: { arya: 2, cable: 2, pushpa: 1 } },
    ],
  },
];

const characters: Record<CharacterId, Character> = {
  pushpa: {
    id: "pushpa",
    name: "PUSHPA RAJ",
    film: "Pushpa: The Rise",
    description:
      "You are the unbreakable force — rising from dust, fighting through fire. Like Pushpa Raj, you never bow down, never surrender. Your loyalty runs deep, your courage runs deeper. You are the storm no one saw coming.",
    traits: ["Fierce", "Loyal", "Fearless", "Resilient"],
    gradient: "linear-gradient(135deg, #dc143c, #e8291c, #8b0000)",
    bgColor: "from-crimson/10 via-ember/5 to-transparent",
    borderColor: "border-crimson/30",
    textColor: "text-crimson",
  },
  bantu: {
    id: "bantu",
    name: "BANTU",
    film: "Ala Vaikunthapurramuloo",
    description:
      "You are the charmer who wins hearts without trying. Like Bantu, you blend style, wit, and a deep love for family into one irresistible package. Life throws curveballs at you, but you hit them out of the park with a smile.",
    traits: ["Charming", "Witty", "Stylish", "Family-Oriented"],
    gradient: "linear-gradient(135deg, #f0d68a, #d4a843, #8a6f2a)",
    bgColor: "from-gold/10 via-gold-dim/5 to-transparent",
    borderColor: "border-gold/30",
    textColor: "text-gold",
  },
  lucky: {
    id: "lucky",
    name: "LUCKY",
    film: "Race Gurram",
    description:
      "You are the carefree soul who makes everything look easy. Like Lucky, you radiate confidence, live in the moment, and turn every situation into an adventure. Your energy is contagious and your charm is unmatched.",
    traits: ["Carefree", "Confident", "Fun-Loving", "Charismatic"],
    gradient: "linear-gradient(135deg, #87CEEB, #4682B4, #1E90FF)",
    bgColor: "from-sky-400/10 via-sky-500/5 to-transparent",
    borderColor: "border-sky-400/30",
    textColor: "text-sky-400",
  },
  arya: {
    id: "arya",
    name: "ARYA",
    film: "Arya",
    description:
      "You are the passionate romantic who loves with everything. Like Arya, you wear your heart on your sleeve, persist against all odds, and believe love is worth fighting for. Your devotion is your superpower.",
    traits: ["Passionate", "Persistent", "Romantic", "Devoted"],
    gradient: "linear-gradient(135deg, #ff69b4, #e75480, #c71585)",
    bgColor: "from-pink-500/10 via-rose-500/5 to-transparent",
    borderColor: "border-pink-500/30",
    textColor: "text-pink-400",
  },
  cable: {
    id: "cable",
    name: "CABLE RAJU",
    film: "Vedam",
    description:
      "You are the selfless soul who puts others before yourself. Like Cable Raju, you carry the weight of the world on your shoulders and still find the strength to fight for what's right. Your courage inspires everyone around you.",
    traits: ["Selfless", "Brave", "Compassionate", "Strong"],
    gradient: "linear-gradient(135deg, #2ecc71, #27ae60, #1a8a4a)",
    bgColor: "from-emerald-500/10 via-emerald-accent/5 to-transparent",
    borderColor: "border-emerald-500/30",
    textColor: "text-emerald-400",
  },
  bunny: {
    id: "bunny",
    name: "BUNNY",
    film: "Bunny",
    description:
      "You are the rebel who plays by no one's rules. Like Bunny, you carve your own path, challenge the status quo, and live life on your own terms. Your independence is magnetic and your spirit is untamed.",
    traits: ["Rebellious", "Bold", "Independent", "Free-Spirited"],
    gradient: "linear-gradient(135deg, #9b59b6, #8e44ad, #6c3483)",
    bgColor: "from-purple-500/10 via-purple-400/5 to-transparent",
    borderColor: "border-purple-500/30",
    textColor: "text-purple-400",
  },
};

/* ═══════════════════════════════════════════════════════════
   GOLD PARTICLES
   ═══════════════════════════════════════════════════════════ */

function GoldParticles() {
  // Deterministic pseudo-random: decorative particles must match on the server
  // and the client, otherwise React reports a hydration mismatch on every
  // inline style.
  const particles = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          id: i,
          left: r(1) * 100,
          delay: r(2) * 4,
          duration: 2.5 + r(3) * 3,
          size: 2 + r(4) * 5,
          opacity: 0.3 + r(5) * 0.7,
          xDrift: (r(6) - 0.5) * 80,
        };
      }),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: "110vh", x: `${p.xDrift}px`, opacity: 0, scale: 0 }}
          animate={{
            y: "-10vh",
            opacity: [0, p.opacity, p.opacity, 0],
            scale: [0, 1, 1, 0.5],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute rounded-full"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: "radial-gradient(circle, #f0d68a, #d4a843)",
            boxShadow: "0 0 6px rgba(212,168,67,0.4)",
          }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   PROGRESS BAR
   ═══════════════════════════════════════════════════════════ */

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = (current / total) * 100;
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[10px] tracking-[0.3em] text-smoke/40 uppercase">
          Question {current} of {total}
        </span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-gold/60">
          {Math.round(pct)}%
        </span>
      </div>
      <div className="relative h-1.5 bg-charcoal/80 rounded-full overflow-hidden border border-gold/8">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background: "linear-gradient(90deg, #8a6f2a, #d4a843, #f0d68a)",
            boxShadow: "0 0 12px rgba(212,168,67,0.4)",
          }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SHARE CARD (DOM-based)
   ═══════════════════════════════════════════════════════════ */

function ShareCard({
  character,
  onClose,
}: {
  character: Character;
  onClose: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const shareText = `I got ${character.name} from ${character.film} on the Allu Arjun Character Quiz! Which AA character are you?`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareOnWhatsApp = () => {
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`,
      "_blank"
    );
  };

  const shareOnTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
      "_blank"
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        ref={cardRef}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-md border border-gold/20 bg-obsidian/95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gold top accent */}
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: character.gradient }} />

        {/* Content */}
        <div className="p-8 text-center">
          {/* Character Avatar */}
          <div
            className="w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 border-2"
            style={{
              background: character.gradient,
              borderColor: "rgba(255,255,255,0.15)",
            }}
          >
            <span className="font-mass text-3xl text-white/90">
              {character.name.charAt(0)}
            </span>
          </div>

          <p className="font-mono text-[9px] tracking-[0.4em] text-smoke/40 uppercase mb-2">
            You got
          </p>
          <h3
            className="font-mass text-3xl tracking-wide uppercase"
            style={{ color: character.textColor.replace("text-", "") }}
          >
            {character.name}
          </h3>
          <p className="font-mono text-[10px] tracking-[0.2em] text-smoke/50 mt-1">
            {character.film}
          </p>

          {/* Traits */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {character.traits.map((t) => (
              <span
                key={t}
                className="px-3 py-1 text-[10px] font-mono tracking-wider uppercase border rounded-full"
                style={{
                  borderColor: "rgba(212,168,67,0.2)",
                  color: "rgba(212,168,67,0.7)",
                  background: "rgba(212,168,67,0.05)",
                }}
              >
                {t}
              </span>
            ))}
          </div>

          {/* Divider */}
          <div className="my-6 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

          <p className="font-mono text-[9px] tracking-[0.3em] text-smoke/30 uppercase mb-4">
            Share your result
          </p>

          {/* Share buttons */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={shareOnWhatsApp}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600/80 hover:bg-emerald-600 text-white text-[11px] font-mono tracking-wider uppercase transition-colors duration-300"
            >
              WhatsApp
            </button>
            <button
              onClick={shareOnTwitter}
              className="flex items-center gap-2 px-4 py-2.5 bg-sky-600/80 hover:bg-sky-600 text-white text-[11px] font-mono tracking-wider uppercase transition-colors duration-300"
            >
              Twitter
            </button>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-4 py-2.5 border border-gold/25 hover:border-gold/50 text-gold/70 hover:text-gold text-[11px] font-mono tracking-wider uppercase transition-all duration-300"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-smoke/40 hover:text-ivory transition-colors text-lg"
        >
          ×
        </button>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN QUIZ COMPONENT
   ═══════════════════════════════════════════════════════════ */

export default function CharacterQuiz() {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [scores, setScores] = useState<Record<CharacterId, number>>({
    pushpa: 0,
    bantu: 0,
    lucky: 0,
    arya: 0,
    cable: 0,
    bunny: 0,
  });
  const [result, setResult] = useState<CharacterId | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [history, setHistory] = useState<
    { character: CharacterId; date: string; name: string }[]
  >([]);
  const [transitioning, setTransitioning] = useState(false);

  // Load history
  useEffect(() => {
    try {
      const saved = localStorage.getItem("aa-quiz-history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  const saveToHistory = useCallback(
    (charId: CharacterId) => {
      const newEntry = {
        character: charId,
        name: characters[charId].name,
        date: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };
      const updated = [newEntry, ...history].slice(0, 5);
      setHistory(updated);
      try {
        localStorage.setItem("aa-quiz-history", JSON.stringify(updated));
      } catch {}
    },
    [history]
  );

  const handleAnswer = useCallback(
    (answer: Answer) => {
      if (transitioning) return;
      setTransitioning(true);

      // Update scores
      const newScores = { ...scores };
      Object.entries(answer.weights).forEach(([char, weight]) => {
        newScores[char as CharacterId] += weight;
      });
      setScores(newScores);

      // Next question or result
      setTimeout(() => {
        if (currentQ < questions.length - 1) {
          setCurrentQ((p) => p + 1);
        } else {
          // Determine winner
          const winner = Object.entries(newScores).reduce(
            (best, [char, score]) =>
              score > best[1] ? [char, score] : best,
            ["pushpa", -Infinity]
          )[0] as CharacterId;
          setResult(winner);
          saveToHistory(winner);
        }
        setTransitioning(false);
      }, 400);
    },
    [scores, currentQ, transitioning, saveToHistory]
  );

  const restart = useCallback(() => {
    setStarted(false);
    setCurrentQ(0);
    setScores({
      pushpa: 0,
      bantu: 0,
      lucky: 0,
      arya: 0,
      cable: 0,
      bunny: 0,
    });
    setResult(null);
    setShowShare(false);
  }, []);

  const character = result ? characters[result] : null;

  return (
    <div className="relative min-h-screen bg-obsidian text-ivory overflow-hidden">
      <GoldParticles />

      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gold/[0.02] blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-10 min-h-screen flex flex-col">
        {/* ─── START SCREEN ─── */}
        {!started && !result && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col items-center justify-center text-center"
          >
            {/* Crown icon */}
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", damping: 15 }}
              className="mb-8 relative"
            >
              <div className="absolute inset-[-20px] rounded-full border border-gold/10 animate-pulse-slow" />
              <div className="absolute inset-[-40px] rounded-full border border-gold/5 animate-pulse-slow" style={{ animationDelay: "1s" }} />
              <div className="w-20 h-20 rounded-full border border-gold/40 bg-gradient-to-b from-gold/15 to-transparent flex items-center justify-center glow-gold">
                <Sparkles size={30} className="text-gold" />
              </div>
            </motion.div>

            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="font-mono text-[9px] tracking-[0.5em] text-gold/50 uppercase mb-4 block"
            >
              Personality Quiz
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="font-mass text-5xl md:text-7xl tracking-wide uppercase text-ivory text-embossed leading-none"
            >
              WHICH ALLU ARJUN
              <br />
              <span className="text-gradient-gold glow-gold-text">CHARACTER</span>
              <br />
              ARE YOU?
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="font-display italic text-sm md:text-base text-smoke/60 mt-6 max-w-md leading-relaxed"
            >
              Answer 10 questions and discover which iconic Allu Arjun character
              matches your personality.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="mt-10"
            >
              <button
                onClick={() => setStarted(true)}
                className="group relative px-10 py-4 border border-gold/40 hover:border-gold bg-gold/5 hover:bg-gold/10 transition-all duration-500 overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-gold uppercase">
                  Start Quiz
                  <ChevronRight
                    size={14}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-gold/0 via-gold/5 to-gold/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </button>
            </motion.div>

            {/* Past results preview */}
            {history.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1 }}
                className="mt-16 w-full max-w-sm"
              >
                <div className="flex items-center gap-2 justify-center mb-4">
                  <History size={12} className="text-gold/40" />
                  <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/40 uppercase">
                    Your Past Results
                  </span>
                </div>
                <div className="space-y-2">
                  {history.slice(0, 3).map((entry, i) => {
                    const c = characters[entry.character];
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between px-4 py-2.5 border border-gold/8 bg-charcoal/30"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ background: c.gradient }}
                          >
                            <span className="font-mass text-[10px] text-white/90">
                              {c.name.charAt(0)}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] tracking-wider text-ivory/70">
                            {c.name}
                          </span>
                        </div>
                        <span className="font-mono text-[9px] text-smoke/30">
                          {entry.date}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ─── QUIZ IN PROGRESS ─── */}
        {started && !result && (
          <div className="flex-1 flex flex-col">
            {/* Progress */}
            <div className="mb-8">
              <ProgressBar current={currentQ + 1} total={questions.length} />
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex flex-col"
              >
                {/* Question number */}
                <div className="mb-6">
                  <span className="font-mass text-6xl md:text-7xl text-gold/10 leading-none">
                    Q{currentQ + 1}
                  </span>
                </div>

                {/* Question text */}
                <h2 className="font-heading text-xl md:text-2xl lg:text-3xl tracking-wide uppercase text-ivory text-embossed mb-10 leading-tight">
                  {questions[currentQ].question}
                </h2>

                {/* Answer options */}
                <div className="space-y-3">
                  {questions[currentQ].answers.map((answer, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.15 + i * 0.08,
                        duration: 0.5,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => handleAnswer(answer)}
                      disabled={transitioning}
                      className="group relative w-full text-left px-6 py-5 border border-gold/10 hover:border-gold/40 bg-charcoal/20 hover:bg-charcoal/50 transition-all duration-400 overflow-hidden disabled:opacity-60"
                    >
                      {/* Hover accent line */}
                      <div className="absolute left-0 top-0 w-[2px] h-0 bg-gold group-hover:h-full transition-all duration-500" />

                      <div className="flex items-center gap-4">
                        {/* Option letter */}
                        <span className="shrink-0 w-8 h-8 flex items-center justify-center border border-gold/15 group-hover:border-gold/40 text-gold/40 group-hover:text-gold font-mono text-[10px] tracking-wider transition-all duration-300">
                          {String.fromCharCode(65 + i)}
                        </span>

                        {/* Answer text */}
                        <span className="text-sm md:text-[15px] text-smoke/70 group-hover:text-ivory transition-colors duration-300 leading-relaxed">
                          {answer.text}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ─── RESULT SCREEN ─── */}
        {result && character && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex-1 flex flex-col items-center py-10"
          >
            {/* Result header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="text-center mb-10"
            >
              <span className="font-mono text-[9px] tracking-[0.5em] text-gold/50 uppercase mb-3 block">
                Your character is
              </span>
              <h1 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-embossed leading-none">
                {character.name}
              </h1>
              <p className="font-mono text-[11px] tracking-[0.2em] text-smoke/50 mt-3">
                from {character.film}
              </p>
            </motion.div>

            {/* Result card */}
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full max-w-lg border ${character.borderColor} bg-gradient-to-br ${character.bgColor} overflow-hidden mb-8`}
            >
              {/* Top gradient bar */}
              <div className="h-1" style={{ background: character.gradient }} />

              {/* Character avatar */}
              <div className="p-8 text-center">
                <div
                  className="w-28 h-28 mx-auto rounded-full flex items-center justify-center mb-6 border-2"
                  style={{
                    background: character.gradient,
                    borderColor: "rgba(255,255,255,0.1)",
                    boxShadow: `0 0 40px ${character.textColor.replace("text-", "rgba(")}40)`,
                  }}
                >
                  <span className="font-mass text-4xl text-white/90">
                    {character.name.charAt(0)}
                  </span>
                </div>

                <h2
                  className="font-mass text-3xl tracking-wide uppercase"
                  style={{ color: "var(--color-ivory)" }}
                >
                  {character.name}
                </h2>
                <p className="font-mono text-[10px] tracking-[0.2em] text-smoke/50 mt-1 mb-5">
                  {character.film}
                </p>

                <p className="text-sm text-smoke/70 leading-relaxed max-w-sm mx-auto">
                  {character.description}
                </p>

                {/* Traits */}
                <div className="flex flex-wrap justify-center gap-2 mt-6">
                  {character.traits.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 text-[10px] font-mono tracking-wider uppercase border rounded-full"
                      style={{
                        borderColor: "rgba(212,168,67,0.2)",
                        color: "rgba(212,168,67,0.7)",
                        background: "rgba(212,168,67,0.05)",
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom divider */}
              <div className="h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />

              {/* Why you got this */}
              <div className="p-6 bg-obsidian/40">
                <p className="font-mono text-[9px] tracking-[0.3em] text-gold/40 uppercase mb-3">
                  Why you got {character.name}
                </p>
                <p className="text-xs text-smoke/50 leading-relaxed">
                  Based on your answers, your personality resonates most with{" "}
                  <span className="text-ivory/80">{character.name}</span> from{" "}
                  <span className="text-ivory/80">{character.film}</span>. Your
                  choices reflected the traits that define this iconic character.
                </p>
              </div>
            </motion.div>

            {/* Action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="flex flex-wrap gap-3 justify-center"
            >
              <button
                onClick={() => setShowShare(true)}
                className="flex items-center gap-2 px-6 py-3 border border-gold/30 hover:border-gold/60 bg-gold/5 hover:bg-gold/10 transition-all duration-400 group"
              >
                <Share2
                  size={14}
                  className="text-gold/60 group-hover:text-gold transition-colors"
                />
                <span className="font-mono text-[10px] tracking-[0.2em] text-gold/70 group-hover:text-gold uppercase transition-colors">
                  Share Result
                </span>
              </button>

              <button
                onClick={restart}
                className="flex items-center gap-2 px-6 py-3 border border-charcoal hover:border-gold/30 transition-all duration-400 group"
              >
                <RotateCcw
                  size={14}
                  className="text-smoke/40 group-hover:text-gold/60 transition-colors"
                />
                <span className="font-mono text-[10px] tracking-[0.2em] text-smoke/50 group-hover:text-smoke/70 uppercase transition-colors">
                  Try Again
                </span>
              </button>
            </motion.div>

            {/* History */}
            {history.length > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-16 w-full max-w-md"
              >
                <div className="flex items-center gap-2 justify-center mb-4">
                  <History size={12} className="text-gold/40" />
                  <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/40 uppercase">
                    Your Past Results
                  </span>
                </div>
                <div className="space-y-2">
                  {history.slice(0, 5).map((entry, i) => {
                    const c = characters[entry.character];
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between px-4 py-2.5 border border-gold/8 bg-charcoal/30"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background: c.gradient }}
                          >
                            <span className="font-mass text-[8px] text-white/90">
                              {c.name.charAt(0)}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] tracking-wider text-ivory/60">
                            {c.name}
                          </span>
                        </div>
                        <span className="font-mono text-[9px] text-smoke/30">
                          {entry.date}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>

      {/* Share modal */}
      <AnimatePresence>
        {showShare && character && (
          <ShareCard
            character={character}
            onClose={() => setShowShare(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

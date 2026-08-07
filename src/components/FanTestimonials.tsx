"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Heart, MapPin, Star } from "lucide-react";
import ChapterKicker from "./ChapterKicker";

interface FanTestimonial {
  name: string;
  location: string;
  text: string;
  rating: number;
  language: string;
}

const testimonials: FanTestimonial[] = [
  {
    name: "Priya Sharma",
    location: "Hyderabad, Telangana",
    text: "I grew up watching Allu Arjun's films. Arya changed Telugu cinema for my generation. Every time I watch him dance, I feel like anything is possible. Pushpa made the whole world notice what we always knew — he is the Icon Star.",
    rating: 5,
    language: "Telugu",
  },
  {
    name: "Arjun Reddy",
    location: "Bengaluru, Karnataka",
    text: "The way he transformed for Pushpa — from the walk to the body language — that is not just acting, that is complete dedication. He made us proud on a global stage. No one else could have done Pushpa Raj like that.",
    rating: 5,
    language: "Kannada",
  },
  {
    name: "Mohammed Farhan",
    location: "Dubai, UAE",
    text: "Living outside India, Allu Arjun's films are my connection to home. When Ala Vaikunthapurramuloo released, the entire Gulf celebrated. His dance is universal — my Arab friends love him too.",
    rating: 5,
    language: "Hindi",
  },
  {
    name: "Lakshmi Devi",
    location: "Vijayawada, Andhra Pradesh",
    text: "I have watched every single Allu Arjun film on first day, first show since Arya. My children think I am crazy but he represents our Telugu pride. His National Award was the happiest day of my fan life.",
    rating: 5,
    language: "Telugu",
  },
  {
    name: "Karthik Menon",
    location: "Kochi, Kerala",
    text: "As a Malayali, I discovered Allu Arjun through Pushpa. Now I have gone back and watched his entire filmography. Race Gurram and Julayi are my favorites. He proves that talent has no language barrier.",
    rating: 5,
    language: "Malayalam",
  },
  {
    name: "Sanjay Gupta",
    location: "Mumbai, Maharashtra",
    text: "I was skeptical about South cinema until a friend made me watch Pushpa. Allu Arjun's screen presence is unreal. He commands every frame he is in. Now I follow Telugu cinema regularly because of him.",
    rating: 5,
    language: "Hindi",
  },
  {
    name: "Riya Banerjee",
    location: "Kolkata, West Bengal",
    text: "The dance sequence in Butta Bomma made me learn the steps in one night. That is the kind of influence he has. He does not just perform — he makes you want to move with him.",
    rating: 5,
    language: "Bengali",
  },
  {
    name: "David Wilson",
    location: "London, United Kingdom",
    text: "I stumbled upon Pushpa on Netflix and became an instant fan. Allu Arjun's charisma transcends language. I have since watched Arya and Ala Vaikunthapurramuloo. He is one of the most magnetic actors I have ever seen.",
    rating: 5,
    language: "English",
  },
  {
    name: "Aisha Patel",
    location: "Ahmedabad, Gujarat",
    text: "My mother and I bonded over Allu Arjun's films. We watched Pushpa 2 together on opening day and cried during the emotional scenes. He brings families together through cinema. That is his real power.",
    rating: 5,
    language: "Gujarati",
  },
];

export default function FanTestimonials() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={sectionRef}
      id="fante"
      className="relative py-24 md:py-32 bg-obsidian bg-grain overflow-hidden"
    >
      <ChapterKicker chapter="15" title="The Fans" ghost="9" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Ambient lighting */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[25%] left-[15%] w-[500px] h-[500px] rounded-full bg-gold/[0.03] blur-[250px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full bg-crimson/[0.02] blur-[200px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-2">
              <Heart size={11} className="text-gold/50" />
              Voices of the Fandom
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <h2 className="font-mass text-4xl md:text-6xl lg:text-7xl tracking-wide uppercase text-ivory text-embossed">
            WHAT <span className="text-gradient-gold glow-gold-text">FANS</span> SAY
          </h2>
          <p className="font-mono text-[9px] tracking-[0.25em] text-smoke/40 uppercase mt-4">
            Real voices from the Allu Arjun fandom across India and the world
          </p>
        </motion.div>

        {/* Testimonial cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testimonials.map((t, i) => (
            <motion.div
              key={`${t.name}-${i}`}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.06 }}
              className="relative border border-charcoal/60 bg-charcoal/20 p-6 hover:border-gold/15 transition-all duration-500 group"
            >
              {/* Corner accents */}
              <div className="absolute -top-1.5 -left-1.5 w-3 h-3 border-t border-l border-gold/10" />
              <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 border-b border-r border-gold/10" />

              {/* Stars */}
              <div className="flex gap-1 mb-3">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={10} className="text-gold fill-gold" />
                ))}
              </div>

              {/* Quote */}
              <p className="font-body text-sm text-ivory/70 leading-relaxed mb-4 group-hover:text-ivory/90 transition-colors">
                &ldquo;{t.text}&rdquo;
              </p>

              {/* Author */}
              <div className="border-t border-charcoal/50 pt-3 flex items-center justify-between">
                <div>
                  <p className="font-heading text-xs tracking-wider text-ivory uppercase">
                    {t.name}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <MapPin size={9} className="text-gold/40" />
                    <span className="font-mono text-[8px] text-smoke/40">{t.location}</span>
                  </div>
                </div>
                <span className="font-mono text-[8px] tracking-wider text-gold/30 uppercase border border-gold/15 px-2 py-0.5">
                  {t.language}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

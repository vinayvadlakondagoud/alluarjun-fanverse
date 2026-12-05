"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import {
  Users,
  Clapperboard,
  Music2,
  Building2,
  Camera,
  Swords,
  Scissors,
  Sparkles,
  Star,
  ChevronDown,
} from "lucide-react";
import dynamic from "next/dynamic";
const ThreeHeading = dynamic(() => import("./ThreeHeading"), { ssr: false });
import ChapterKicker from "./ChapterKicker";

/* ════════════════════════ DATA — verified credits ════════════════════════
   Every credit below is fact-checked against public filmography records.   */

type Dept =
  | "Director"
  | "Music"
  | "Actress"
  | "Actor"
  | "Producer"
  | "Camera"
  | "Action"
  | "Dance"
  | "Editor";

interface Collaborator {
  name: string;
  dept: Dept;
  films: string[];
  note?: string;
  highlight?: boolean;
}

const collaborators: Collaborator[] = [
  /* ── Directors ── */
  { name: "Sukumar", dept: "Director", films: ["Arya", "Arya 2", "Pushpa: The Rise", "Pushpa 2: The Rule"], note: "The definitive partnership — from Arya to the Pushpa phenomenon", highlight: true },
  { name: "Trivikram Srinivas", dept: "Director", films: ["Julayi", "S/O Satyamurthy", "Ala Vaikunthapurramuloo"], note: "Three films, three family blockbusters", highlight: true },
  { name: "Puri Jagannadh", dept: "Director", films: ["Desamuduru", "Iddarammayilatho"] },
  { name: "V.V. Vinayak", dept: "Director", films: ["Bunny", "Badrinath"] },
  { name: "Boyapati Srinu", dept: "Director", films: ["Sarrainodu"] },
  { name: "Surender Reddy", dept: "Director", films: ["Race Gurram"] },
  { name: "Harish Shankar", dept: "Director", films: ["DJ: Duvvada Jagannadham"] },
  { name: "K. Raghavendra Rao", dept: "Director", films: ["Gangotri"], note: "Launched him as a lead — the veteran's 100th film" },
  { name: "Krish Jagarlamudi", dept: "Director", films: ["Vedam"] },
  { name: "Gunasekhar", dept: "Director", films: ["Rudhramadevi"] },
  { name: "A. Karunakaran", dept: "Director", films: ["Happy"] },
  { name: "Bhaskar", dept: "Director", films: ["Parugu"] },
  { name: "Vakkantham Vamsi", dept: "Director", films: ["Naa Peru Surya"], note: "Race Gurram's writer turned director" },
  { name: "Atlee", dept: "Director", films: ["AA22 × A6 (upcoming)"], note: "The next chapter — a pan-world spectacle" },

  /* ── Music ── */
  { name: "Devi Sri Prasad", dept: "Music", films: ["Arya", "Bunny", "Arya 2", "Julayi", "Iddarammayilatho", "S/O Satyamurthy", "DJ", "Pushpa: The Rise", "Pushpa 2: The Rule"], note: "9 albums — the sound of the Icon Star, Srivalli to Oo Antava", highlight: true },
  { name: "S. Thaman", dept: "Music", films: ["Race Gurram", "Sarrainodu", "Ala Vaikunthapurramuloo"], note: "Butta Bomma & Ramuloo Ramulaa" },
  { name: "M.M. Keeravani", dept: "Music", films: ["Gangotri", "Vedam", "Badrinath"] },
  { name: "Mani Sharma", dept: "Music", films: ["Parugu", "Varudu"] },
  { name: "Ilaiyaraaja", dept: "Music", films: ["Rudhramadevi"] },
  { name: "Yuvan Shankar Raja", dept: "Music", films: ["Happy"] },
  { name: "Vishal–Shekhar", dept: "Music", films: ["Naa Peru Surya"] },
  { name: "Chakri", dept: "Music", films: ["Desamuduru"] },

  /* ── Leading ladies & co-stars ── */
  { name: "Rashmika Mandanna", dept: "Actress", films: ["Pushpa: The Rise", "Pushpa 2: The Rule"], note: "Srivalli to the Pushpa saga's beating heart", highlight: true },
  { name: "Pooja Hegde", dept: "Actress", films: ["DJ: Duvvada Jagannadham", "Ala Vaikunthapurramuloo"] },
  { name: "Samantha", dept: "Actress", films: ["S/O Satyamurthy", "Pushpa: The Rise (Oo Antava)"] },
  { name: "Ileana D'Cruz", dept: "Actress", films: ["Julayi"] },
  { name: "Kajal Aggarwal", dept: "Actress", films: ["Arya 2"] },
  { name: "Shruti Haasan", dept: "Actress", films: ["Race Gurram"] },
  { name: "Anu Emmanuel", dept: "Actress", films: ["Naa Peru Surya"] },
  { name: "Genelia D'Souza", dept: "Actress", films: ["Happy"] },
  { name: "Amala Paul", dept: "Actress", films: ["Iddarammayilatho"] },
  { name: "Hansika Motwani", dept: "Actress", films: ["Desamuduru"], note: "Her Telugu debut" },
  { name: "Anu Mehta", dept: "Actress", films: ["Arya"] },
  { name: "Tabu", dept: "Actress", films: ["Ala Vaikunthapurramuloo"] },
  { name: "Fahadh Faasil", dept: "Actor", films: ["Pushpa: The Rise", "Pushpa 2: The Rule"], note: "Bhanwar Singh Shekhawat — the perfect adversary", highlight: true },

  /* ── Producers & studios ── */
  { name: "Mythri Movie Makers", dept: "Producer", films: ["Pushpa: The Rise", "Pushpa 2: The Rule"], note: "Naveen Yerneni & Y. Ravi Shankar — India's biggest franchise", highlight: true },
  { name: "Allu Aravind · Geetha Arts", dept: "Producer", films: ["Bunny", "Happy", "Badrinath", "Sarrainodu", "Ala Vaikunthapurramuloo"], note: "The family banner behind the journey" },
  { name: "S. Radha Krishna · Haarika & Hassine", dept: "Producer", films: ["Julayi", "Ala Vaikunthapurramuloo"] },
  { name: "Dil Raju · SVC", dept: "Producer", films: ["DJ: Duvvada Jagannadham"] },
  { name: "Nallamalupu Bujji", dept: "Producer", films: ["Race Gurram"] },

  /* ── Craft — camera, action, dance, edit ── */
  { name: "Miroslaw Kuba Brozek", dept: "Camera", films: ["Pushpa: The Rise", "Pushpa 2: The Rule"], note: "The raw, earthy Pushpa frame" },
  { name: "P.S. Vinod", dept: "Camera", films: ["Ala Vaikunthapurramuloo"] },
  { name: "Peter Hein", dept: "Action", films: ["Pushpa: The Rise", "Pushpa 2: The Rule"] },
  { name: "Ram–Lakshman", dept: "Action", films: ["Arya", "and many more since 2004"] },
  { name: "Prem Rakshith", dept: "Dance", films: ["Srivalli", "Pushpa hook steps"], note: "National-Award-winning choreographer" },
  { name: "Jani Master", dept: "Dance", films: ["Butta Bomma", "Pushpa 2"] },
  { name: "Ganesh Acharya", dept: "Dance", films: ["Oo Antava"] },
  { name: "Karthika Srinivas", dept: "Editor", films: ["Pushpa: The Rise", "Pushpa 2: The Rule"] },
];

/* ── Department styling ── */
const deptAccent: Record<Dept, { text: string; border: string; bg: string; bar: string }> = {
  Director: { text: "text-gold", border: "border-gold/40", bg: "bg-gold/10", bar: "from-gold/60" },
  Music: { text: "text-emerald-accent", border: "border-emerald-accent/40", bg: "bg-emerald-accent/10", bar: "from-emerald-accent/60" },
  Actress: { text: "text-crimson", border: "border-crimson/40", bg: "bg-crimson/10", bar: "from-crimson/60" },
  Actor: { text: "text-ember", border: "border-ember/40", bg: "bg-ember/10", bar: "from-ember/60" },
  Producer: { text: "text-gold-light", border: "border-gold-light/40", bg: "bg-gold-light/10", bar: "from-gold-light/60" },
  Camera: { text: "text-ivory/80", border: "border-ivory/30", bg: "bg-ivory/5", bar: "from-ivory/40" },
  Action: { text: "text-ember", border: "border-ember/40", bg: "bg-ember/10", bar: "from-ember/60" },
  Dance: { text: "text-crimson", border: "border-crimson/40", bg: "bg-crimson/10", bar: "from-crimson/60" },
  Editor: { text: "text-ivory/80", border: "border-ivory/30", bg: "bg-ivory/5", bar: "from-ivory/40" },
};

const featured = collaborators.filter((c) => c.highlight);

interface Group {
  title: string;
  sub: string;
  icon: React.ReactNode;
  depts: Dept[];
}

const groups: Group[] = [
  { title: "The Directors", sub: "Visionaries behind the camera", icon: <Clapperboard size={14} className="text-gold/50" />, depts: ["Director"] },
  { title: "The Composers", sub: "Architects of the chartbusters", icon: <Music2 size={14} className="text-emerald-accent/50" />, depts: ["Music"] },
  { title: "The Co-Stars", sub: "Leading ladies & scene partners", icon: <Users size={14} className="text-crimson/50" />, depts: ["Actress", "Actor"] },
  { title: "The Studios", sub: "Banners that backed the vision", icon: <Building2 size={14} className="text-gold-light/50" />, depts: ["Producer"] },
  { title: "The Craft", sub: "Camera · Action · Dance · Edit", icon: <Camera size={14} className="text-ivory/40" />, depts: ["Camera", "Action", "Dance", "Editor"] },
];

const deptIcon: Partial<Record<Dept, React.ReactNode>> = {
  Camera: <Camera size={10} />,
  Action: <Swords size={10} />,
  Dance: <Sparkles size={10} />,
  Editor: <Scissors size={10} />,
};

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);
  return isMobile;
}

export default function CollaboratorsNetwork() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [featuredExpanded, setFeaturedExpanded] = useState(false);

  return (
    <section
      ref={sectionRef}
      id="collaborators"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
    >
      <ChapterKicker title="The Collaborators" ghost="30" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Ambient lighting */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] rounded-full bg-gold/[0.03] blur-[120px]" />
        <div className="absolute bottom-[20%] left-[5%] w-[400px] h-[400px] rounded-full bg-emerald-accent/[0.02] blur-[120px]" />
        <div className="absolute top-[60%] left-[45%] w-[350px] h-[350px] rounded-full bg-crimson/[0.02] blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-2">
              <Users size={11} className="text-gold/50" />
              The Creative Force
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          {/* The 3D word below is client-only, so the page's real heading lives
              here where it can be prerendered. */}
          <h1 className="sr-only">
            Allu Arjun Collaborators — The Inner Circle
          </h1>
          <ThreeHeading
            segments={[
              { text: "THE INNER ", tone: "ivory" },
              { text: "CIRCLE", tone: "gold" },
            ]}
            heightClass="h-[74px] md:h-[118px] lg:h-[146px]"
            fallback={
              <h2 className="font-mass text-4xl md:text-6xl lg:text-7xl tracking-wide uppercase text-ivory text-embossed">
                THE INNER <span className="text-gradient-gold glow-gold-text">CIRCLE</span>
              </h2>
            }
          />
          <p className="font-mono text-[9px] tracking-[0.25em] text-smoke/85 uppercase mt-4">
            Every hand that shaped the legend — directors to composers, co-stars to craft
          </p>
        </motion.div>

        {/* ── Featured spotlight — the defining partnerships ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-6">
            <Star size={14} className="text-gold/60" />
            <h3 className="font-heading text-sm tracking-[0.25em] text-gold/70 uppercase">Defining Partnerships</h3>
            <span className="flex-1 h-px bg-gradient-to-r from-gold/30 to-transparent" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(featuredExpanded ? featured : featured.slice(0, 3)).map((person, i) => {
              const a = deptAccent[person.dept];
              return (
                <motion.div
                  key={person.name}
                  initial={{ opacity: 0, y: 24 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.55, delay: 0.2 + i * 0.08 }}
                  className="relative border border-gold/25 bg-gradient-to-b from-charcoal/40 to-charcoal/10 p-5 group hover:border-gold/50 transition-colors duration-300 overflow-hidden"
                >
                  {/* accent bar */}
                  <div className={`absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r ${a.bar} to-transparent`} />
                  {/* big film-count numeral */}
                  <span className="absolute -top-3 right-2 font-mass text-[64px] leading-none text-gold/[0.07] select-none group-hover:text-gold/[0.12] transition-colors">
                    {String(person.films.length).padStart(2, "0")}
                  </span>

                  <div className="flex items-start justify-between gap-2 mb-1 relative">
                    <h4 className="font-heading text-lg tracking-wide text-ivory group-hover:text-gold transition-colors">
                      {person.name}
                    </h4>
                    <span className={`shrink-0 font-mono text-[8px] tracking-wider uppercase px-2 py-0.5 border ${a.border} ${a.text} ${a.bg}`}>
                      {person.dept}
                    </span>
                  </div>
                  <p className="font-mono text-[9px] tracking-[0.1em] text-gold/50 uppercase mb-3">
                    {person.films.length} {person.films.length === 1 ? "film" : "films"} together
                  </p>
                  {person.note && (
                    <p className="text-[11px] leading-relaxed text-smoke/85 italic mb-3">{person.note}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {person.films.map((film) => (
                      <span key={film} className="font-mono text-[8px] text-smoke/75 bg-charcoal/60 border border-charcoal px-2 py-0.5 rounded-sm">
                        {film}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
          {!featuredExpanded && featured.length > 3 && (
            <div className="flex justify-center mt-4 sm:hidden">
              <button
                onClick={() => setFeaturedExpanded(true)}
                className="font-mono text-[9px] tracking-[0.2em] text-gold/60 uppercase border border-gold/20 px-4 py-1.5 hover:border-gold/40 hover:text-gold/80 transition-colors"
              >
                Show All ({featured.length})
              </button>
            </div>
          )}
        </motion.div>

        {/* ── Department groups — full crew, top to bottom ── */}
        {groups.map((group, gi) => (
          <CollaboratorGroup
            key={group.title}
            group={group}
            items={collaborators.filter((c) => group.depts.includes(c.dept) && !c.highlight)}
            isInView={isInView}
            delay={0.35 + gi * 0.12}
          />
        ))}

        {/* ── Closing stat strip ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="mt-14 border-t border-charcoal pt-6 flex flex-wrap justify-center gap-x-10 gap-y-3"
        >
          {[
            { n: "14", label: "Directors" },
            { n: "8", label: "Composers" },
            { n: "9", label: "DSP Albums" },
            { n: "4", label: "Films with Sukumar" },
            { n: "20+", label: "Years of Cinema" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <span className="font-mass text-2xl text-gradient-gold">{s.n}</span>
              <span className="block font-mono text-[8px] tracking-[0.25em] text-smoke/85 uppercase mt-1">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function CollaboratorGroup({
  group,
  items,
  isInView,
  delay,
}: {
  group: Group;
  items: Collaborator[];
  isInView: boolean;
  delay: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const isMobile = useIsMobile();
  const sorted = [...items].sort((a, b) => b.films.length - a.films.length);

  const showGrid = !isMobile || expanded;

  return (
    <div className="mb-12 last:mb-0">
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="flex items-center gap-3 mb-2 w-full text-left md:pointer-events-none"
      >
        {group.icon}
        <h3 className="font-heading text-sm tracking-[0.25em] text-ivory/70 uppercase">{group.title}</h3>
        <span className="flex-1 h-px bg-charcoal" />
        <span className="font-mono text-[9px] text-smoke/75">{String(sorted.length).padStart(2, "0")}</span>
        <ChevronDown
          size={14}
          className={`text-smoke/75 transition-transform duration-300 md:hidden ${expanded ? "rotate-180" : ""}`}
        />
      </button>
      <p className="font-mono text-[8px] tracking-[0.2em] text-smoke/75 uppercase mb-6 ml-7">{group.sub}</p>

      <AnimatePresence initial={false}>
        {showGrid && (
          <motion.div
            key="grid"
            initial={isMobile ? { height: 0, opacity: 0 } : false}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sorted.map((person, i) => {
                const a = deptAccent[person.dept];
                return (
                  <motion.div
                    key={person.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: delay + i * 0.04 }}
                    className="relative border border-charcoal/60 bg-charcoal/20 p-4 hover:border-gold/30 hover:bg-charcoal/30 transition-all duration-300 group"
                  >
                    <div className="absolute -top-1.5 -left-1.5 w-3 h-3 border-t border-l border-gold/10 group-hover:border-gold/30 transition-colors" />
                    <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 border-b border-r border-gold/10 group-hover:border-gold/30 transition-colors" />

                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-heading text-base tracking-wide text-ivory group-hover:text-gold transition-colors">
                        {person.name}
                      </h4>
                      <span className={`shrink-0 inline-flex items-center gap-1 font-mono text-[8px] tracking-wider uppercase px-2 py-0.5 border ${a.border} ${a.text} ${a.bg}`}>
                        {deptIcon[person.dept]}
                        {person.dept}
                      </span>
                    </div>

                    {person.note && (
                      <p className="text-[10px] leading-relaxed text-smoke/75 italic mb-2">{person.note}</p>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {person.films.map((film) => (
                        <span
                          key={film}
                          className="font-mono text-[8px] text-smoke/85 bg-charcoal/50 px-2 py-0.5 rounded-sm"
                        >
                          {film}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import NameWall from "@/components/NameWall";
import About from "@/components/About";
import Upcoming from "@/components/Upcoming";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import SectionDivider from "@/components/SectionDivider";
import SectionReveal from "@/components/SectionReveal";
import ExploreCta from "@/components/ExploreCta";
import { SectionSkeleton, TimelineSkeleton } from "@/components/Skeletons";

const FilmographyVault = dynamic(() => import("@/components/FilmographyVault"), {
  loading: () => <SectionSkeleton />,
});

const BoxOfficeTracker = dynamic(() => import("@/components/BoxOfficeTracker"), {
  loading: () => <SectionSkeleton />,
});

const Awards = dynamic(() => import("@/components/Awards"), {
  loading: () => <SectionSkeleton />,
});

const Timeline = dynamic(() => import("@/components/Timeline"), {
  loading: () => <TimelineSkeleton />,
});

const MassEntryCountdown = dynamic(() => import("@/components/MassEntryCountdown"), {
  loading: () => <SectionSkeleton />,
});

export const metadata: Metadata = {
  // The root layout deliberately omits a canonical (see the note in
  // src/app/layout.tsx). Only the homepage needs one, so it is set here.
  alternates: { canonical: "/" },
};

/**
 * The homepage is nine chapters, not the whole site.
 *
 * It used to mount seventeen full sections (47,000 px, 5.7k DOM nodes) and
 * duplicate pages that already existed as routes. Everything that was really
 * a destination — quotes, gallery, collaborators, Pushpa, videos, fan pulse —
 * now lives there, and each chapter here ends with a door to it.
 */
export default function Home() {
  return (
    <>
      <ScrollProgress />
      <main id="main-content">
        {/* 01 — Hero */}
        <Hero />
        <SectionDivider />

        {/* 02 — The many faces */}
        <SectionReveal>
          <NameWall />
        </SectionReveal>
        <ExploreCta
          href="/filmography"
          label="every identity"
          note="Each screen name lives inside a film — browse the full vault"
          variant="primary"
        />
        <SectionDivider />

        {/* 03 — The rise */}
        <SectionReveal>
          <About />
        </SectionReveal>
        <ExploreCta
          href="/about"
          label="the full profile"
          note="The full story — from a producer's son to the National Award"
        />
        <SectionDivider />

        {/* 04 — What's next */}
        <SectionReveal delay={0.1}>
          <Upcoming />
        </SectionReveal>
        <ExploreCta
          href="/countdown"
          label="the countdown"
          note="Days, hours and seconds to the next mass entry"
        />
        <SectionDivider />

        {/* 05 — The vault */}
        <SectionReveal delay={0.05}>
          <FilmographyVault />
        </SectionReveal>
        <ExploreCta
          href="/filmography"
          label="the filmography"
          note="All 21 films, with posters, cast and box-office numbers"
        />
        <SectionDivider />

        {/* 06 — The numbers */}
        <SectionReveal>
          <BoxOfficeTracker />
        </SectionReveal>
        <ExploreCta
          href="/filmography"
          label="the films behind them"
          note="Every title, poster and release year in one place"
        />
        <SectionDivider />

        {/* 07 — The recognition */}
        <SectionReveal>
          <Awards />
        </SectionReveal>
        <ExploreCta
          href="/awards"
          label="the trophy wall"
          note="Every trophy and honour, year by year"
        />
        <SectionDivider />

        {/* 08 — The journey */}
        <SectionReveal>
          <Timeline />
        </SectionReveal>
        <ExploreCta
          href="/timeline"
          label="the full timeline"
          note="Every turning point, from 1985 to the next chapter"
        />
        <SectionDivider />

        {/* 09 — The mass entry */}
        <SectionReveal>
          <MassEntryCountdown />
        </SectionReveal>
        <ExploreCta
          href="/explore"
          label="the rest of the fan verse"
          note="Quotes, collaborators, Pushpa, videos, fan pulse and more"
        />
      </main>
      <BackToTop />
    </>
  );
}

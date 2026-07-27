import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import NameWall from "@/components/NameWall";
import About from "@/components/About";
import Upcoming from "@/components/Upcoming";
import QuoteDivider from "@/components/QuoteDivider";
import InterviewQuotes from "@/components/InterviewQuotes";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import SectionDivider from "@/components/SectionDivider";
import { SectionSkeleton, TimelineSkeleton } from "@/components/Skeletons";

const FilmographyVault = dynamic(() => import("@/components/FilmographyVault"), {
  loading: () => <SectionSkeleton />,
});

const BoxOfficeTracker = dynamic(() => import("@/components/BoxOfficeTracker"), {
  loading: () => <SectionSkeleton />,
});

const CollaboratorsNetwork = dynamic(() => import("@/components/CollaboratorsNetwork"), {
  loading: () => <SectionSkeleton />,
});

const PhotoGallery = dynamic(() => import("@/components/PhotoGallery"), {
  loading: () => <SectionSkeleton />,
});

const Awards = dynamic(() => import("@/components/Awards"), {
  loading: () => <SectionSkeleton />,
});

const Timeline = dynamic(() => import("@/components/Timeline"), {
  loading: () => <TimelineSkeleton />,
});

const PushpaUniverse = dynamic(() => import("@/components/PushpaUniverse"), {
  loading: () => <SectionSkeleton />,
});

const SocialFeed = dynamic(() => import("@/components/SocialFeed"), {
  loading: () => <SectionSkeleton />,
});

const FanPulse = dynamic(() => import("@/components/FanPulse"), {
  loading: () => <SectionSkeleton />,
});

const FanTestimonials = dynamic(() => import("@/components/FanTestimonials"), {
  loading: () => <SectionSkeleton />,
});

const MassEntryCountdown = dynamic(() => import("@/components/MassEntryCountdown"), {
  loading: () => <SectionSkeleton />,
});

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main id="main-content">
        {/* 1. Hero — visual hook */}
        <Hero />
        <SectionDivider />

        {/* 2. NameWall — identity impact */}
        <NameWall />
        <SectionDivider />

        {/* 3. About — story & context */}
        <About />
        <SectionDivider />

        {/* 4. Upcoming — urgency, what's next NOW */}
        <Upcoming />
        <SectionDivider />

        {/* 5. FilmographyVault — proof & depth (lazy loaded) */}
        <FilmographyVault />
        <SectionDivider />

        {/* 6. BoxOfficeTracker — numbers that speak */}
        <BoxOfficeTracker />
        <SectionDivider />

        {/* 7. QuoteDivider — emotional break */}
        <QuoteDivider
          quote="My only competition is with myself. I want to be a better actor, a better dancer, a better human being, every single day."
          author="Allu Arjun"
        />

        {/* 7b. InterviewQuotes — real interview quotes carousel */}
        <InterviewQuotes />
        <SectionDivider />

        {/* 8. PhotoGallery — eye candy (lazy loaded) */}
        <PhotoGallery />
        <SectionDivider />

        {/* 9. Awards — credibility (lazy loaded) */}
        <Awards />
        <SectionDivider />

        {/* 10. Timeline — career journey (lazy loaded) */}
        <Timeline />
        <SectionDivider />

        {/* 11. CollaboratorsNetwork — creative partners */}
        <CollaboratorsNetwork />
        <SectionDivider />

        {/* 12. PushpaUniverse — franchise love (lazy loaded) */}
        <PushpaUniverse />
        <SectionDivider />

        {/* 13. QuoteDivider — emotional break */}
        <QuoteDivider
          quote="Style is not about what you wear. It is about who you are. I let my work speak for itself."
          author="Allu Arjun"
        />

        {/* 14. SocialFeed — video content (lazy loaded) */}
        <SocialFeed />
        <SectionDivider />

        {/* 15. FanPulse — news & community (lazy loaded) */}
        <FanPulse />
        <SectionDivider />

        {/* 16. FanTestimonials — fan voices (lazy loaded) */}
        <FanTestimonials />
        <SectionDivider />

        {/* 17. MassEntryCountdown — closing urgency (lazy loaded) */}
        <MassEntryCountdown />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}

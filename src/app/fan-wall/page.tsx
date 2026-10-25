import ScrollReveal from "@/components/ScrollReveal";
import FanWall from "@/components/FanWall";

export default function FanWallPage() {
  return (
    <>
      <main id="main-content" className="min-h-screen bg-obsidian">
        <ScrollReveal direction="up" delay={0}>
          <FanWall />
        </ScrollReveal>
      </main>
    </>
  );
}

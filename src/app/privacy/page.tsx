import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { FILM_COUNT } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy & Disclaimer — Allu Arjun Fan Tribute",
  description:
    "How this unofficial Allu Arjun fan tribute handles data (it doesn't collect any), what is stored on your own device, image and trademark credits, and how to request a takedown.",
  path: "/privacy",
});

const LAST_UPDATED = "25 October 2026";

const sections = [
  {
    heading: "It is an unofficial fan project",
    body: [
      "This site is a non-commercial tribute built by fans, for fans. It is not affiliated with, endorsed by, sponsored by, or connected to Allu Arjun, his family, his management, Geetha Arts, Sukumar Writings, Mythri Movie Makers, or any production house, studio, distributor or brand mentioned on these pages.",
      "Nothing here should be read as an official statement from the actor or his representatives. Film details, box-office figures and release dates are compiled from public reporting; where a figure is an estimate, it is labelled as one.",
    ],
  },
  {
    heading: "No accounts, no cookies, no tracking",
    body: [
      "There is no sign-up, no login, no comment system and no server-side database. The site sets no cookies and runs no analytics, advertising or fingerprinting scripts. No personal data is transmitted to us, because there is nowhere for it to go.",
      "The only network calls the site makes are for the pages and media you request, and one optional read-only lookup of publicly listed cinema showtimes used to label the Box Office and upcoming-release cards. That request carries no identifier for you.",
    ],
  },
  {
    heading: "What is stored on your device",
    body: [
      "Three entries in your browser's local storage keep the interactive features working. They never leave your browser and we cannot read them:",
    ],
    list: [
      "fanwall-tributes — the tributes you write on the Fan Wall",
      "aa-quiz-history — your character-quiz results, so you can retake it",
      "aa-preloaded — a session flag so the intro animation only plays once per visit",
    ],
    after: [
      "Clearing site data in your browser deletes all three permanently. There is no copy anywhere else, so an erased tribute cannot be recovered by us or by you.",
    ],
  },
  {
    heading: "Images, names and trademarks",
    body: [
      "Film stills, posters, logos, song titles, character names and trademarks remain the property of their respective owners and are used here for identification, commentary and criticism only. Their presence is not a claim of ownership or a licence.",
      `Every film reference on this site is one of the ${FILM_COUNT} titles in Allu Arjun's filmography; no third-party library is resold or redistributed.`,
    ],
  },
  {
    heading: "Takedown and corrections",
    body: [
      "If you own the rights to material on this site and would like it amended, credited differently or removed, that request will be honoured promptly and without argument. The same applies to any factual error — a wrong year, a misattributed award, an inflated figure.",
      "Open an issue on the project's public repository with the page URL and the change you want. Rights holders can request removal of an entire page or image set.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      <section className="relative overflow-hidden pt-32 pb-12 md:pt-44">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/3 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.03] blur-[120px]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-3xl px-6">
          <span className="mb-6 inline-flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] uppercase tracking-[0.5em] text-gold/60">
              The Fine Print
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/40" />
          </span>

          <h1 className="font-mass text-4xl uppercase tracking-wide text-ivory text-embossed md:text-6xl">
            PRIVACY &amp; DISCLAIMER
          </h1>

          <p className="mt-5 max-w-xl font-display text-lg italic text-smoke/70 md:text-xl">
            A fan tribute should be honest about what it is, what it keeps and
            what it does not own.
          </p>

          <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.25em] text-smoke/80">
            Last updated {LAST_UPDATED}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 pb-24">
        {sections.map((section, i) => (
          <section
            key={section.heading}
            className="border-t border-charcoal/60 py-10 first:border-t-0 first:pt-0"
          >
            <div className="mb-4 flex items-baseline gap-4">
              <span className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-gold/40">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="font-heading text-base uppercase tracking-[0.2em] text-ivory/90 md:text-lg">
                {section.heading}
              </h2>
            </div>

            <div className="space-y-4 pl-0 md:pl-9">
              {section.body.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="text-[13.5px] leading-relaxed text-smoke/85 md:text-sm"
                >
                  {paragraph}
                </p>
              ))}

              {section.list && (
                <ul className="space-y-2 border-l border-gold/15 pl-4">
                  {section.list.map((item) => (
                    <li
                      key={item}
                      className="font-mono text-[11.5px] leading-relaxed text-smoke/75"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {section.after?.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="text-[13.5px] leading-relaxed text-smoke/85 md:text-sm"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}

        <div className="mt-4 border-t border-charcoal/60 pt-8">
          <p className="text-[13px] leading-relaxed text-smoke/75">
            Still curious about the site itself? The{" "}
            <Link
              href="/explore"
              className="text-gold/70 underline decoration-gold/20 underline-offset-4 transition-colors hover:text-gold"
            >
              explore index
            </Link>{" "}
            lists every page, and the{" "}
            <Link
              href="/about"
              className="text-gold/70 underline decoration-gold/20 underline-offset-4 transition-colors hover:text-gold"
            >
              biography
            </Link>{" "}
            covers the career this tribute is about.
          </p>
        </div>
      </div>
    </main>
  );
}

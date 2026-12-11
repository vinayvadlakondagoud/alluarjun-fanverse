import Link from "next/link";
import { HeartIcon } from "./icons/UiIcons";
import { SOCIAL_ICON_BY_PLATFORM } from "./icons/SocialIcons";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";
import { SOCIAL_PROFILES } from "@/lib/social";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/lib/nav";
import { LAST_UPDATED, LAST_UPDATED_LABEL } from "@/data/boxOffice";

/**
 * The footer is static content. It used to be a client component because a
 * framer-motion `useInView` faded it in; that cost a hydration pass and a
 * framer-motion chunk on every route to animate something the visitor only
 * sees after scrolling to the bottom (by which time the animation had already
 * finished). It is a server component now, with a CSS entrance.
 */
export default function Footer() {
  return (
    <footer className="relative bg-obsidian border-t border-charcoal overflow-hidden">
      {/* Top 3D divider */}
      <div className="divider-3d" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 md:py-20">
        <div className="aa-fade-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 border border-gold/40 flex items-center justify-center border-3d-glow">
                  <span className="font-heading text-gold text-lg font-bold">
                    AA
                  </span>
                </div>
                <div>
                  <p className="font-heading text-sm tracking-[0.3em] text-ivory/90">
                    ALLU ARJUN
                  </p>
                  <p className="text-[9px] tracking-[0.4em] text-gold/80 uppercase">
                    The Icon Star
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-[46ch] font-body text-[15px] leading-relaxed text-ivory/75">
                A tribute to the cinematic journey of India&apos;s Icon Star — celebrating
                two decades of excellence, {FILM_COUNT} films, {AWARD_COUNT} awards, and an
                enduring legacy in Indian cinema.
              </p>
            </div>

            <div className="md:col-span-1">
              <h2 className="font-heading text-sm tracking-[0.2em] text-ivory/70 uppercase mb-4">
                Quick Links
              </h2>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                {[...PRIMARY_NAV, ...SECONDARY_NAV].map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center -my-3 text-sm text-smoke/90 hover:text-gold transition-colors duration-300 font-body"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-sm tracking-[0.2em] text-ivory/70 uppercase mb-4">
                Follow the Star
              </h2>
              <div className="flex gap-3">
                {SOCIAL_PROFILES.map((profile) => {
                  const Icon = SOCIAL_ICON_BY_PLATFORM[profile.platform];
                  return (
                    <a
                      key={profile.platform}
                      href={profile.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-11 h-11 border border-charcoal flex items-center justify-center text-smoke/70 hover:border-gold/30 hover:text-gold hover:glow-gold transition-all duration-300 border-3d"
                      aria-label={`${profile.platform} — ${profile.handle}`}
                    >
                      <Icon size={16} />
                    </a>
                  );
                })}
              </div>
              <p className="mt-4 text-[11px] text-ivory/60 font-mono leading-relaxed">
                <span className="text-gold/85 uppercase tracking-wider text-[9px] block mb-1">Disclaimer</span>
                Unofficial fan tribute, not affiliated with Allu Arjun, his management
                or any production house. Stills, posters, film titles and trademarks
                remain the property of their respective studios and photographers and
                appear here for commentary.{" "}
                <Link
                  href="/privacy"
                  className="text-gold/85 underline decoration-gold/30 underline-offset-2 transition-colors hover:text-gold"
                >
                  Privacy &amp; full disclaimer
                </Link>
              </p>
            </div>
          </div>

          <div className="border-t border-charcoal pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-[11px] text-ivory/60 font-mono tracking-wide">
                &copy; 2026 — Fan Tribute to Allu Arjun.
              </p>
              <p className="text-[11px] text-ivory/60 font-mono tracking-wide flex items-center gap-1.5">
                Made with <HeartIcon size={10} className="text-gold/75" /> for the fans
              </p>
            </div>

            {/* Provenance. A date that moves and a named source do more for a
                fan archive's credibility than any amount of polish. */}
            <div className="mt-6 border-t border-charcoal/70 pt-4 grid gap-1.5 md:grid-cols-2 md:gap-x-10">
              <p className="aa-source">
                <span className="text-gold/85 uppercase tracking-[0.18em]">Last updated</span>{" "}
                <time dateTime={LAST_UPDATED}>{LAST_UPDATED_LABEL}</time> — box-office
                figures are rounded worldwide theatrical gross, restated in 2026 rupees
                from studio and trade reports.
              </p>
              <p className="aa-source md:text-right">
                Stills and posters © their respective studios and photographers;
                film titles and marks © their owners. Shown for commentary under fair use.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

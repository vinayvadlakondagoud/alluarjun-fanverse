import { ImageResponse } from "next/og";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";
import { LAST_UPDATED_LABEL } from "@/data/boxOffice";

export const alt = "Allu Arjun — The Icon Star | Fan Archive";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

/**
 * The share card follows the site's palette rule: a near-black ground, gold
 * for the archive (wordmark, rules, counts), ivory for the reading line, and
 * no fire gradient. It also carries a date, because a shared link is often a
 * reader's first and only view of the archive.
 */
export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(ellipse 85% 70% at 50% 36%, #241a09 0%, #150f07 40%, #0a090c 72%, #050508 100%)",
          position: "relative",
        }}
      >
        {/* top hairline */}
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 160,
            right: 160,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(212,168,67,0.65), transparent)",
          }}
        />

        <div
          style={{
            fontSize: 22,
            letterSpacing: 12,
            color: "rgba(212,168,67,0.9)",
            textTransform: "uppercase",
            marginBottom: 30,
          }}
        >
          A Fan Archive · Est. 2003
        </div>

        <div
          style={{
            fontSize: 132,
            fontWeight: 800,
            letterSpacing: 4,
            color: "#e8c874",
            textShadow: "0 0 70px rgba(212,168,67,0.32)",
            display: "flex",
          }}
        >
          ALLU ARJUN
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div style={{ width: 64, height: 1, background: "rgba(212,168,67,0.5)" }} />
          <div
            style={{
              fontSize: 31,
              fontStyle: "italic",
              color: "#f5f0e8",
              display: "flex",
            }}
          >
            The Icon Star
          </div>
          <div style={{ width: 64, height: 1, background: "rgba(212,168,67,0.5)" }} />
        </div>

        <div
          style={{
            marginTop: 42,
            display: "flex",
            alignItems: "center",
            gap: 30,
            fontSize: 20,
            letterSpacing: 3,
            color: "rgba(245,240,232,0.72)",
            textTransform: "uppercase",
          }}
        >
          <span>{FILM_COUNT} Films</span>
          <div style={{ width: 1, height: 16, background: "rgba(212,168,67,0.4)" }} />
          <span>{AWARD_COUNT} Awards</span>
          <div style={{ width: 1, height: 16, background: "rgba(212,168,67,0.4)" }} />
          <span>1 National Award</span>
        </div>

        {/* bottom provenance rule + line */}
        <div
          style={{
            position: "absolute",
            bottom: 46,
            left: 160,
            right: 160,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 17,
            letterSpacing: 2,
            color: "rgba(245,240,232,0.55)",
            textTransform: "uppercase",
          }}
        >
          <span>alluarjun-website.vercel.app</span>
          <span>Last updated {LAST_UPDATED_LABEL}</span>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 82,
            left: 160,
            right: 160,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(212,168,67,0.5), transparent)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}

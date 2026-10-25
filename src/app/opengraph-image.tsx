import { ImageResponse } from "next/og";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";

export const alt = "Allu Arjun — The Icon Star | Fan Tribute";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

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
            "radial-gradient(ellipse 95% 75% at 50% 40%, #2a1f10 0%, #1c1409 32%, #100b08 62%, #060507 100%)",
          position: "relative",
        }}
      >
        {/* top hairline */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 200,
            right: 200,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(212,168,67,0.6), transparent)",
          }}
        />

        <div
          style={{
            fontSize: 24,
            letterSpacing: 14,
            color: "rgba(212,168,67,0.7)",
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          A Fan Tribute To
        </div>

        <div
          style={{
            fontSize: 130,
            fontWeight: 800,
            letterSpacing: 6,
            color: "#f5efe0",
            textShadow: "0 0 60px rgba(212,168,67,0.45)",
            display: "flex",
          }}
        >
          ALLU ARJUN
        </div>

        <div
          style={{
            marginTop: 24,
            fontSize: 34,
            fontStyle: "italic",
            color: "#d4a843",
            display: "flex",
          }}
        >
          The Icon Star
        </div>

        <div
          style={{
            marginTop: 44,
            display: "flex",
            alignItems: "center",
            gap: 32,
            fontSize: 20,
            letterSpacing: 4,
            color: "rgba(245,239,224,0.55)",
            textTransform: "uppercase",
          }}
        >
          <span>{FILM_COUNT} Films</span>
          <div style={{ width: 1, height: 16, background: "rgba(212,168,67,0.35)" }} />
          <span>{AWARD_COUNT} Awards</span>
          <div style={{ width: 1, height: 16, background: "rgba(212,168,67,0.35)" }} />
          <span>National Award Winner</span>
        </div>

        {/* bottom hairline */}
        <div
          style={{
            position: "absolute",
            bottom: 40,
            left: 200,
            right: 200,
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(212,168,67,0.6), transparent)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}

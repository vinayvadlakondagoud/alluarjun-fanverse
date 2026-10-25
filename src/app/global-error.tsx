"use client";

/**
 * Last-resort boundary: catches errors thrown in the root layout itself.
 * It replaces the root layout, so `globals.css` and the custom fonts are not
 * guaranteed to be present — every style here is inline on purpose.
 */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const gold = "#d4a843";
  const ivory = "#f5f0e8";
  const smoke = "#8a8a98";

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050508",
          color: ivory,
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          padding: "24px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ maxWidth: 440, textAlign: "center" }}>
          <div
            style={{
              width: 64,
              height: 1,
              margin: "0 auto 32px",
              background: `linear-gradient(90deg, transparent, ${gold}, transparent)`,
            }}
          />
          <p
            style={{
              fontSize: 10,
              letterSpacing: "0.5em",
              textTransform: "uppercase",
              color: `${gold}88`,
              margin: "0 0 16px",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            Application Error
          </p>
          <h1
            style={{
              fontSize: 40,
              lineHeight: 1.1,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              margin: "0 0 16px",
            }}
          >
            Something broke
          </h1>
          <p style={{ color: smoke, fontSize: 14, lineHeight: 1.7, margin: "0 0 12px" }}>
            The page failed to load. Reloading usually fixes it.
          </p>
          {error.digest && (
            <p
              style={{
                color: `${smoke}88`,
                fontSize: 11,
                fontFamily: "ui-monospace, monospace",
                margin: "0 0 24px",
              }}
            >
              ref: {error.digest}
            </p>
          )}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 28 }}>
            <button
              onClick={() => unstable_retry()}
              style={{
                padding: "12px 24px",
                background: "transparent",
                border: `1px solid ${gold}55`,
                color: gold,
                fontSize: 11,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                fontFamily: "ui-monospace, monospace",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* global-error replaces the root layout, so a full document load
                is the only reliable way back. next/link cannot be used here. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                padding: "12px 24px",
                border: `1px solid #2a2a38`,
                color: smoke,
                fontSize: 11,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                fontFamily: "ui-monospace, monospace",
                textDecoration: "none",
              }}
            >
              Go home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}

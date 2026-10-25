"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * First-party Core Web Vitals reporter.
 *
 * No third-party script, no cookie, no identifier: each metric is beamed to
 * our own `/api/vitals` route as it finalises, and the route writes one line
 * to the server log. That is enough to answer "is the site getting slower?"
 * without shipping an analytics SDK or asking anyone for consent.
 *
 * `sendBeacon` is used because LCP/CLS/INP often finalise while the page is
 * being hidden or unloaded, where a normal fetch is cancelled.
 */
export default function WebVitals() {
  useReportWebVitals((metric) => {
    const body = JSON.stringify({
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      id: metric.id,
      path: window.location.pathname,
    });

    if (process.env.NODE_ENV !== "production") {
      // Keep local runs quiet; the endpoint is the thing being tested.
      return;
    }

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/vitals",
        new Blob([body], { type: "application/json" })
      );
      return;
    }

    void fetch("/api/vitals", {
      method: "POST",
      body,
      headers: { "content-type": "application/json" },
      keepalive: true,
    });
  });

  return null;
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Baseline hardening. Vercel already terminates TLS and sends HSTS, so these
   * cover the headers it does not: MIME sniffing, referrer leakage, device
   * permissions the site never asks for, and clickjacking.
   *
   * No CSP yet on purpose. The site ships inline JSON-LD, a WebGL renderer and
   * a proxied booking feed; a strict script-src needs nonce plumbing through
   * the App Router, and a broken CSP is worse than none. `frame-ancestors` is
   * covered by X-Frame-Options below until that work is done.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            // `camera=(self)` on purpose: the AR poster exhibit on /ar asks for
            // a camera stream. Everything else stays off, and no third-party
            // frame can use the camera through this origin.
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;

"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";

/**
 * Route-level error boundary. Without this file a single thrown error anywhere
 * in a section takes the whole route down to the framework's default screen.
 * Next.js 16 renamed the recovery callback from `reset` to `unstable_retry`.
 */
export default function ErrorBoundaryPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    // Replace with a real reporter (Sentry, etc.) when one is wired up.
    console.error(error);
  }, [error]);

  return (
    <div className="relative min-h-[75vh] flex items-center justify-center overflow-hidden bg-obsidian px-6">
      <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] rounded-full bg-gold/3 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[360px] h-[360px] rounded-full bg-ember/3 blur-[160px] pointer-events-none" />

      <div className="relative z-10 text-center max-w-md">
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent mx-auto mb-8" />

        <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">
          Unexpected Error
        </span>

        <h1 className="font-mass text-4xl md:text-5xl tracking-wide uppercase text-ivory text-embossed mb-4">
          Something <span className="text-gradient-gold">Broke</span>
        </h1>

        <p className="font-body text-sm text-smoke/55 leading-relaxed mb-3">
          This section hit an error and stopped rendering. The rest of the site is
          still fine — you can retry, or head back home.
        </p>

        {error.digest && (
          <p className="font-mono text-[10px] tracking-wider text-smoke/30 mb-8">
            ref: {error.digest}
          </p>
        )}

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={() => unstable_retry()}
            className="inline-flex items-center gap-2 px-6 py-3 border border-gold/30 text-gold/80 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-gold/50 hover:text-gold hover:bg-gold/5 transition-all duration-300"
          >
            <RotateCcw size={14} />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 border border-charcoal text-smoke/50 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-gold/20 hover:text-smoke transition-all duration-300"
          >
            <Home size={14} />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

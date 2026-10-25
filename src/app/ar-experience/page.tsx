"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ARPosterExperience from "@/components/ARPosterExperience";

export default function ARExperiencePage() {
  return (
    <>
      <main id="main-content" className="min-h-screen bg-obsidian">
        <div className="pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 font-mono text-xs text-smoke hover:text-gold transition-colors uppercase tracking-widest"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back to explore
            </Link>
          </div>

          <ARPosterExperience />

          <div className="divider-3d mt-12" />
        </div>
      </main>
    </>
  );
}

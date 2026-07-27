"use client";

import { motion } from "framer-motion";

function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-charcoal/50 ${className}`}>
      <motion.div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(212,168,67,0.04) 50%, transparent 100%)",
        }}
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

export function SectionSkeleton() {
  return (
    <div className="py-24 md:py-32 px-6 lg:px-10 max-w-7xl mx-auto">
      {/* Title skeleton */}
      <div className="text-center mb-12">
        <Shimmer className="w-24 h-3 rounded-full mx-auto mb-4" />
        <Shimmer className="w-72 md:w-96 h-12 md:h-16 rounded mx-auto" />
      </div>

      {/* Content skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-3">
            <Shimmer className="w-full h-48 rounded" />
            <Shimmer className="w-3/4 h-4 rounded" />
            <Shimmer className="w-1/2 h-3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TimelineSkeleton() {
  return (
    <div className="py-24 md:py-32 px-6 lg:px-10 max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <Shimmer className="w-24 h-3 rounded-full mx-auto mb-4" />
        <Shimmer className="w-64 h-12 rounded mx-auto" />
      </div>
      <div className="space-y-8">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
            <Shimmer className="w-72 h-24 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

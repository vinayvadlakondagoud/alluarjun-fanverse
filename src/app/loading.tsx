/**
 * Route-level loading shell. Deliberately static (no framer-motion) so it can
 * paint before any client JavaScript has been evaluated.
 */
export default function Loading() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-obsidian px-6">
      <div className="text-center">
        <div className="w-10 h-10 mx-auto mb-6 border border-gold/20 border-t-gold rounded-full animate-spin" />
        <p className="font-mono text-[10px] tracking-[0.4em] text-smoke/40 uppercase">
          Loading
        </p>
      </div>
    </div>
  );
}

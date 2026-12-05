"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * HeroWhistle — the signature gesture.
 *
 * Press and hold. A fill runs for 1.3 s, then the hero answers: the rim light
 * swells, dust lifts off the floor, a bloom expands out of frame centre, and a
 * whistle sounds. Release early and it decays instead of firing.
 *
 * Two deliberate choices:
 *
 * 1. **The sound is synthesised, not sampled.** A wolf whistle is a swept sine
 *    with vibrato plus a band-passed breath layer — about 40 lines and 0 bytes
 *    of asset. A sample would be 20–40 KB for something the oscillator does
 *    better, and it would need a licence for the recording.
 * 2. **It reports progress through a CSS variable, not React state.** The fill
 *    updates 60 times a second; a state update at that rate would re-render the
 *    hero and its 18 dust motes sixty times a second to move one ring. Instead
 *    the hold writes `--aa-whistle` on `:root` and every consumer animates in
 *    CSS. Component state changes exactly three times: idle → charging → fired.
 */

const HOLD_MS = 1300;
const RELEASE_MS = 380;
const AFTER_FIRE_MS = 1700;

type Phase = "idle" | "charging" | "fired";

export default function HeroWhistle({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState<Phase>("idle");

  const frame = useRef<number | null>(null);
  const startedAt = useRef(0);
  const value = useRef(0);
  const fired = useRef(false);
  const audio = useRef<AudioContext | null>(null);

  /** Every consumer of the gesture reads this one variable. */
  const publish = useCallback((next: number) => {
    value.current = next;
    document.documentElement.style.setProperty(
      "--aa-whistle",
      next.toFixed(4)
    );
  }, []);

  const stopLoop = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  }, []);

  /** Ease `--aa-whistle` from wherever it is back down to zero. */
  const decay = useCallback(
    (duration: number) => {
      stopLoop();
      const from = value.current;
      const begin = performance.now();

      const step = () => {
        const t = Math.min(1, (performance.now() - begin) / duration);
        publish(from * (1 - t) * (1 - t));
        if (t < 1) {
          frame.current = requestAnimationFrame(step);
        } else {
          frame.current = null;
          fired.current = false;
          setPhase("idle");
        }
      };

      frame.current = requestAnimationFrame(step);
    },
    [publish, stopLoop]
  );

  const sound = useCallback(() => {
    if (typeof window === "undefined") return;

    let ctx = audio.current;
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      audio.current = ctx;
    }
    if (ctx.state === "suspended") void ctx.resume();

    const t0 = ctx.currentTime + 0.01;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.exponentialRampToValueAtTime(0.2, t0 + 0.06);
    master.gain.setValueAtTime(0.2, t0 + 0.78);
    master.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.18);
    master.connect(ctx.destination);

    // The body: sine, fast rise to the peak, a held top note, then the fall.
    // Exponential ramps because pitch is perceived logarithmically — a linear
    // sweep sounds like a slide whistle, not a whistle.
    const body = ctx.createOscillator();
    body.type = "sine";
    const f = body.frequency;
    f.setValueAtTime(940, t0);
    f.exponentialRampToValueAtTime(1880, t0 + 0.24);
    f.setValueAtTime(1880, t0 + 0.3);
    f.exponentialRampToValueAtTime(1520, t0 + 0.54);
    f.exponentialRampToValueAtTime(1080, t0 + 1.12);

    // Vibrato — a real whistle is never a pure tone.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 6.4;
    const depth = ctx.createGain();
    depth.gain.value = 20;
    lfo.connect(depth).connect(f);

    // Breath: band-passed white noise gives the airy edge over the tone.
    const length = Math.ceil(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) channel[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 2600;
    band.Q.value = 1.4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.14;

    body.connect(master);
    noise.connect(band).connect(noiseGain).connect(master);

    const stopAt = t0 + 1.2;
    body.start(t0);
    body.stop(stopAt);
    lfo.start(t0);
    lfo.stop(stopAt);
    noise.start(t0);
    noise.stop(stopAt);
  }, []);

  const begin = useCallback(() => {
    if (phase === "charging") return;
    fired.current = false;
    startedAt.current = performance.now();
    setPhase("charging");

    const step = () => {
      const t = Math.min(1, (performance.now() - startedAt.current) / HOLD_MS);
      publish(t);

      if (t >= 1) {
        frame.current = null;
        if (!fired.current) {
          fired.current = true;
          setPhase("fired");
          sound();
          navigator.vibrate?.(22);
        }
        return;
      }

      frame.current = requestAnimationFrame(step);
    };

    stopLoop();
    frame.current = requestAnimationFrame(step);
  }, [phase, publish, sound, stopLoop]);

  const end = useCallback(() => {
    if (phase === "idle") return;
    decay(fired.current ? AFTER_FIRE_MS : RELEASE_MS);
  }, [decay, phase]);

  useEffect(() => {
    // Leaving the page mid-hold must not leave a live audio context or a
    // half-lit hero behind.
    return () => {
      stopLoop();
      void audio.current?.close();
      document.documentElement.style.removeProperty("--aa-whistle");
    };
  }, [stopLoop]);

  const label =
    phase === "fired"
      ? "Icon Star"
      : phase === "charging"
        ? "Hold…"
        : "Hold to whistle";

  return (
    <button
      type="button"
      onPointerDown={(event) => {
        // Some engines throw NotFoundError when the pointer is already gone (and
        // synthetic pointers never had an id). Losing capture is harmless; losing
        // the whole gesture is not.
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* capture is an optimisation, not a requirement */
        }
        begin();
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (event.repeat) return;
        begin();
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") end();
      }}
      onBlur={end}
      aria-label="Hold to whistle and enter"
      className={`group relative grid place-items-center h-[104px] w-[104px] sm:h-[116px] sm:w-[116px] rounded-full touch-manipulation select-none ${className}`}
    >
      {/* progress ring — driven entirely by the CSS variable */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from -90deg, #e8c98a calc(var(--aa-whistle, 0) * 360deg), rgba(232,201,138,0.14) 0)",
          maskImage:
            "radial-gradient(closest-side, transparent 72%, #000 74%, #000 100%)",
          WebkitMaskImage:
            "radial-gradient(closest-side, transparent 72%, #000 74%, #000 100%)",
        }}
      />

      {/* the plate */}
      <span
        aria-hidden="true"
        className="absolute inset-[10px] rounded-full border border-gold/25 transition-colors duration-300 group-hover:border-gold/50"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(232,201,138,0.16), rgba(8,7,9,0.72) 62%)",
          transform: "scale(calc(1 + var(--aa-whistle, 0) * 0.06))",
        }}
      />

      <span className="relative flex flex-col items-center gap-1.5">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          style={{
            opacity: "calc(0.55 + var(--aa-whistle, 0) * 0.45)",
          }}
        >
          <path
            d="M12 3v8m0 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
            stroke="#e8c98a"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M7.5 8.5 12 11l4.5-2.5"
            stroke="#e8c98a"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold/70 group-hover:text-gold transition-colors">
          {label}
        </span>
      </span>
    </button>
  );
}

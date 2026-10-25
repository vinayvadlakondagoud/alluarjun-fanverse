"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  Music,
  Disc3,
} from "lucide-react";

/* eslint-disable @typescript-eslint/no-namespace */
declare namespace YT {
  class Player {
    constructor(containerId: string, options: Record<string, unknown>);
    playVideo(): void;
    pauseVideo(): void;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    getCurrentTime(): number;
    getDuration(): number;
    setVolume(volume: number): void;
    getVolume(): number;
    mute(): void;
    unMute(): void;
    loadVideoById(videoId: string): void;
    destroy(): void;
    addEventListener(event: string, callback: (event: PlayerEvent) => void): void;
  }
  interface PlayerEvent {
    data: number;
  }
  const PlayerState: { ENDED: number };
}
/* eslint-enable @typescript-eslint/no-namespace */

const soundtracks = [
  { id: 1, title: "Saami Saami", film: "Pushpa: The Rise", year: 2021, composer: "DSP", youtubeId: "JJFVjxFmYlY", duration: "4:15", mood: "mass" },
  { id: 2, title: "Srivalli", film: "Pushpa: The Rise", year: 2021, composer: "DSP", youtubeId: "txHO7PLGE3o", duration: "4:52", mood: "romantic" },
  { id: 3, title: "Butta Bomma", film: "Ala Vaikunthapurramuloo", year: 2020, composer: "Thaman S", youtubeId: "Eb1wc2QcnD0", duration: "4:12", mood: "romantic" },
  { id: 4, title: "Ramuloo Ramulaa", film: "Ala Vaikunthapurramuloo", year: 2020, composer: "Thaman S", youtubeId: "Bg8Yb9zGYyA", duration: "4:05", mood: "party" },
  { id: 5, title: "Pushpa Pushpa", film: "Pushpa 2: The Rule", year: 2024, composer: "DSP", youtubeId: "GalAlkdwlsU", duration: "4:20", mood: "mass" },
  { id: 6, title: "Sooseki", film: "Pushpa 2: The Rule", year: 2024, composer: "DSP", youtubeId: "LH6c2bTM8p0", duration: "4:30", mood: "romantic" },
  { id: 7, title: "Kissik", film: "Pushpa 2: The Rule", year: 2024, composer: "DSP", youtubeId: "LZXJUE9OH_0", duration: "4:08", mood: "dance" },
  { id: 8, title: "Race Gurram Title Song", film: "Race Gurram", year: 2014, composer: "Thaman S", youtubeId: "dV0xgWXBPkQ", duration: "4:30", mood: "mass" },
  { id: 9, title: "Guruvaram", film: "Arya 2", year: 2009, composer: "DSP", youtubeId: "hMJBdLQnmzM", duration: "4:45", mood: "romantic" },
  { id: 10, title: "Sarrainodu Title Song", film: "Sarrainodu", year: 2016, composer: "DSP", youtubeId: "nPylJMXfIME", duration: "3:55", mood: "mass" },
  { id: 11, title: "Naa Peru Surya Title Song", film: "Naa Peru Surya", year: 2018, composer: "DSP", youtubeId: "rGDJV8yEYPM", duration: "4:10", mood: "patriotic" },
  { id: 12, title: "Inkem Inkem", film: "Geetha Govindam", year: 2018, composer: "DSP", youtubeId: "KGs7-GUBm6k", duration: "4:20", mood: "romantic" },
];

type Mood = "all" | "mass" | "romantic" | "party" | "dance" | "patriotic";
type RepeatMode = "off" | "all" | "one";

const moods: { label: string; value: Mood }[] = [
  { label: "All", value: "all" },
  { label: "Mass", value: "mass" },
  { label: "Romantic", value: "romantic" },
  { label: "Party", value: "party" },
  { label: "Dance", value: "dance" },
  { label: "Patriotic", value: "patriotic" },
];

const filmGradients: Record<string, string> = {
  "Pushpa: The Rise": "from-orange-900/80 via-red-900/60 to-amber-900/80",
  "Ala Vaikunthapurramuloo": "from-blue-900/80 via-purple-900/60 to-indigo-900/80",
  "Pushpa 2: The Rule": "from-red-900/80 via-rose-900/60 to-orange-900/80",
  "Race Gurram": "from-emerald-900/80 via-teal-900/60 to-cyan-900/80",
  "Arya 2": "from-violet-900/80 via-purple-900/60 to-fuchsia-900/80",
  "Sarrainodu": "from-yellow-900/80 via-amber-900/60 to-orange-900/80",
  "Naa Peru Surya": "from-sky-900/80 via-blue-900/60 to-indigo-900/80",
  "Geetha Govindam": "from-pink-900/80 via-rose-900/60 to-red-900/80",
};

const VISUALIZER_HEIGHTS = [
  [4, 16, 6, 18, 4],
  [6, 14, 8, 20, 5],
  [5, 17, 4, 15, 7],
  [4, 19, 6, 14, 5],
  [7, 15, 5, 18, 4],
];
const VISUALIZER_DURATIONS = [0.8, 1.0, 0.9, 1.1, 0.85];

function Visualizer({ isPlaying }: { isPlaying: boolean }) {
  const [heights, setHeights] = useState(VISUALIZER_HEIGHTS[0]);
  const indexRef = useRef(0);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % VISUALIZER_HEIGHTS.length;
      setHeights(VISUALIZER_HEIGHTS[indexRef.current]);
    }, 4000);
    return () => clearInterval(id);
  }, [isPlaying]);

  return (
    <div className="flex items-end gap-[3px] h-5">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-gold"
          animate={
            isPlaying
              ? { height: heights[i] }
              : { height: 4 }
          }
          transition={
            isPlaying
              ? {
                  duration: VISUALIZER_DURATIONS[i],
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.1,
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function SoundtrackPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [moodFilter, setMoodFilter] = useState<Mood>("all");
  const [playerReady, setPlayerReady] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const ytPlayerRef = useRef<YT.Player | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const filteredTracks = useMemo(
    () =>
      moodFilter === "all"
        ? soundtracks
        : soundtracks.filter((s) => s.mood === moodFilter),
    [moodFilter]
  );

  const track = filteredTracks[currentTrack] || filteredTracks[0];

  const groupedByFilm = useMemo(() => {
    const groups: { film: string; songs: typeof soundtracks }[] = [];
    const seen = new Set<string>();
    for (const song of filteredTracks) {
      if (!seen.has(song.film)) {
        seen.add(song.film);
        groups.push({
          film: song.film,
          songs: filteredTracks.filter((s) => s.film === song.film),
        });
      }
    }
    return groups;
  }, [filteredTracks]);

  // --- Low-level helpers (no forward references) ---

  const stopProgressTracking = useCallback(() => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
      progressInterval.current = null;
    }
  }, []);

  const startProgressTracking = useCallback(() => {
    stopProgressTracking();
    progressInterval.current = setInterval(() => {
      if (ytPlayerRef.current) {
        const time = ytPlayerRef.current.getCurrentTime();
        const dur = ytPlayerRef.current.getDuration();
        if (dur > 0) {
          setCurrentTime(time);
          setProgress((time / dur) * 100);
        }
      }
    }, 250);
  }, [stopProgressTracking]);

  // --- Refs for callbacks that are referenced in circular patterns ---

  const playNextRef = useRef<() => void>(() => {});
  const handleTrackEndRef = useRef<() => void>(() => {});

  const playNext = useCallback(() => {
    stopProgressTracking();
    if (shuffle) {
      let next;
      do {
        next = Math.floor(Math.random() * filteredTracks.length);
      } while (next === currentTrack && filteredTracks.length > 1);
      setCurrentTrack(next);
    } else if (currentTrack < filteredTracks.length - 1) {
      setCurrentTrack(currentTrack + 1);
    } else if (repeatMode === "all") {
      setCurrentTrack(0);
    } else {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    }
  }, [currentTrack, filteredTracks.length, shuffle, repeatMode, stopProgressTracking]);

  useEffect(() => {
    playNextRef.current = playNext;
  }, [playNext]);

  const handleTrackEnd = useCallback(() => {
    if (repeatMode === "one") {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(0, true);
        ytPlayerRef.current.playVideo();
      }
      return;
    }
    playNextRef.current();
  }, [repeatMode]);

  useEffect(() => {
    handleTrackEndRef.current = handleTrackEnd;
  }, [handleTrackEnd]);

  const playPrev = useCallback(() => {
    stopProgressTracking();
    if (currentTime > 3) {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(0, true);
        setProgress(0);
        setCurrentTime(0);
      }
      return;
    }
    if (currentTrack > 0) {
      setCurrentTrack(currentTrack - 1);
    } else if (repeatMode === "all") {
      setCurrentTrack(filteredTracks.length - 1);
    }
  }, [currentTrack, currentTime, repeatMode, filteredTracks.length, stopProgressTracking]);

  // --- YouTube IFrame API ---

  const initPlayer = useCallback(() => {
    if (ytPlayerRef.current) {
      ytPlayerRef.current.destroy();
    }
    const container = playerContainerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const playerDiv = document.createElement("div");
    playerDiv.id = "yt-player";
    container.appendChild(playerDiv);

    const w = window as unknown as Record<string, unknown>;
    const yt = w.YT as { Player: new (id: string, opts: Record<string, unknown>) => YT.Player };
    ytPlayerRef.current = new yt.Player("yt-player", {
      height: "0",
      width: "0",
      videoId: track?.youtubeId || "",
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
      },
      events: {
        onReady: () => {
          setPlayerReady(true);
          if (ytPlayerRef.current) {
            ytPlayerRef.current.setVolume(volume * 100);
          }
        },
        onStateChange: (event: YT.PlayerEvent) => {
          if (event.data === YT.PlayerState.ENDED) {
            handleTrackEndRef.current();
          }
        },
      },
    });
  }, [track?.youtubeId, volume]);

  const loadYouTubeAPI = useCallback(() => {
    const w = window as unknown as Record<string, unknown>;
    if (w.YT && (w.YT as Record<string, unknown>).Player) {
      initPlayer();
      return;
    }
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScript = document.getElementsByTagName("script")[0];
    firstScript.parentNode?.insertBefore(tag, firstScript);
    (w as Record<string, unknown>)["onYouTubeIframeAPIReady"] = () => initPlayer();
  }, [initPlayer]);

  // --- Effects ---

  useEffect(() => {
    loadYouTubeAPI();
    return () => {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [loadYouTubeAPI]);

  useEffect(() => {
    if (playerReady && ytPlayerRef.current && track) {
      ytPlayerRef.current.loadVideoById(track.youtubeId);
      setProgress(0);
      setCurrentTime(0);
      if (isPlaying) {
        ytPlayerRef.current.playVideo();
        startProgressTracking();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.youtubeId, playerReady, isPlaying, startProgressTracking]);

  useEffect(() => {
    if (!ytPlayerRef.current || !playerReady) return;
    if (isPlaying) {
      ytPlayerRef.current.playVideo();
      startProgressTracking();
    } else {
      ytPlayerRef.current.pauseVideo();
      stopProgressTracking();
    }
  }, [isPlaying, playerReady, startProgressTracking, stopProgressTracking]);

  useEffect(() => {
    if (ytPlayerRef.current && playerReady) {
      ytPlayerRef.current.setVolume(isMuted ? 0 : volume * 100);
    }
  }, [volume, isMuted, playerReady]);

  // --- UI handlers ---

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ytPlayerRef.current || !playerReady) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    const dur = ytPlayerRef.current.getDuration();
    ytPlayerRef.current.seekTo(pct * dur, true);
    setProgress(pct * 100);
    setCurrentTime(pct * dur);
  };

  const handleVolumeChange = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    setVolume(pct);
    setIsMuted(pct === 0);
  };

  const toggleRepeat = () => {
    const modes: RepeatMode[] = ["off", "all", "one"];
    const idx = modes.indexOf(repeatMode);
    setRepeatMode(modes[(idx + 1) % 3]);
  };

  const selectTrack = (globalIndex: number) => {
    const localIdx = filteredTracks.findIndex(
      (s) => s.id === filteredTracks[globalIndex].id
    );
    setCurrentTrack(localIdx >= 0 ? localIdx : 0);
    setIsPlaying(true);
  };

  const findGlobalIndex = (songId: number) => {
    return filteredTracks.findIndex((s) => s.id === songId);
  };

  return (
    <div className="relative min-h-screen bg-obsidian text-ivory pb-32 md:pb-0">
      <div ref={playerContainerRef} className="hidden" />

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-obsidian" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-32 pb-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <Music className="mx-auto mb-4 h-10 w-10 text-gold" />
            <h1 className="font-mass text-5xl sm:text-7xl md:text-8xl tracking-tight text-ivory">
              SOUNDTRACKS
            </h1>
            <p className="mt-3 font-mono text-xs sm:text-sm uppercase tracking-[0.3em] text-smoke">
              The Icon Star &mdash; A Musical Journey
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          >
            {moods.map((m) => (
              <button
                key={m.value}
                onClick={() => {
                  setMoodFilter(m.value);
                  setCurrentTrack(0);
                  setProgress(0);
                  setCurrentTime(0);
                }}
                className={`px-4 py-1.5 rounded-full font-mono text-[10px] sm:text-xs uppercase tracking-widest transition-all duration-300 border ${
                  moodFilter === m.value
                    ? "bg-gold text-obsidian border-gold"
                    : "border-smoke/30 text-smoke hover:border-gold/50 hover:text-gold"
                }`}
              >
                {m.label}
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-24">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative rounded-2xl overflow-hidden bg-onyx border border-charcoal"
              >
                <div
                  className={`relative aspect-square bg-gradient-to-br ${
                    filmGradients[track?.film] || "from-gold/20 via-obsidian to-onyx"
                  } flex items-center justify-center`}
                >
                  <motion.div
                    animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                    transition={
                      isPlaying
                        ? { duration: 4, repeat: Infinity, ease: "linear" }
                        : { duration: 0.5 }
                    }
                    className="relative"
                  >
                    <Disc3 className="h-32 w-32 sm:h-40 sm:w-40 text-gold/30" strokeWidth={1} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-obsidian/80 border-2 border-gold/40 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-gold" />
                      </div>
                    </div>
                  </motion.div>

                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-obsidian/70 backdrop-blur-sm font-mono text-[10px] uppercase tracking-widest text-gold border border-gold/30">
                      {track?.film}
                    </span>
                  </div>

                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full bg-obsidian/70 backdrop-blur-sm font-mono text-[10px] text-ivory/60">
                      {track?.year}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-gold/20 backdrop-blur-sm font-mono text-[10px] uppercase tracking-widest text-gold border border-gold/30 capitalize">
                      {track?.mood}
                    </span>
                  </div>

                  <div className="absolute bottom-4 right-4">
                    <Visualizer isPlaying={isPlaying} />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-mass text-xl sm:text-2xl text-ivory truncate">
                        {track?.title}
                      </h2>
                      <p className="font-mono text-xs text-smoke mt-1 truncate">
                        {track?.film} &mdash; {track?.year}
                      </p>
                      <p className="font-mono text-[10px] text-gold/60 mt-1 uppercase tracking-wider">
                        {track?.composer}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div
                      className="group relative h-1.5 bg-charcoal rounded-full cursor-pointer overflow-hidden"
                      onClick={handleSeek}
                    >
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold to-gold-light rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-gold rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg shadow-gold/30"
                        style={{ left: `calc(${progress}% - 6px)` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1.5">
                      <span className="font-mono text-[10px] text-smoke/60">
                        {formatTime(currentTime)}
                      </span>
                      <span className="font-mono text-[10px] text-smoke/60">
                        {track?.duration}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setShuffle(!shuffle)}
                        className={`p-2 rounded-lg transition-colors ${
                          shuffle ? "text-gold bg-gold/10" : "text-smoke/50 hover:text-gold"
                        }`}
                        aria-label="Shuffle"
                      >
                        <Shuffle size={16} />
                      </button>
                      <button
                        onClick={toggleRepeat}
                        className={`p-2 rounded-lg transition-colors relative ${
                          repeatMode !== "off" ? "text-gold bg-gold/10" : "text-smoke/50 hover:text-gold"
                        }`}
                        aria-label="Repeat"
                      >
                        {repeatMode === "one" ? <Repeat1 size={16} /> : <Repeat size={16} />}
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={playPrev}
                        className="p-2 text-ivory/70 hover:text-gold transition-colors"
                        aria-label="Previous"
                      >
                        <SkipBack size={20} fill="currentColor" />
                      </button>
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-12 h-12 rounded-full bg-gold flex items-center justify-center text-obsidian hover:bg-gold-light transition-colors shadow-lg shadow-gold/20"
                        aria-label={isPlaying ? "Pause" : "Play"}
                      >
                        {isPlaying ? (
                          <Pause size={20} fill="currentColor" />
                        ) : (
                          <Play size={20} fill="currentColor" className="ml-0.5" />
                        )}
                      </button>
                      <button
                        onClick={playNext}
                        className="p-2 text-ivory/70 hover:text-gold transition-colors"
                        aria-label="Next"
                      >
                        <SkipForward size={20} fill="currentColor" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-2 text-smoke/50 hover:text-gold transition-colors"
                        aria-label="Mute"
                      >
                        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                      <div
                        className="hidden sm:block w-20 h-1.5 bg-charcoal rounded-full cursor-pointer relative group"
                        onClick={handleVolumeChange}
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-gold/60 rounded-full"
                          style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="space-y-6">
              {groupedByFilm.map((group) => (
                <div key={group.film}>
                  <div className="flex items-center gap-3 mb-3 px-1">
                    <div className={`w-1 h-6 rounded-full bg-gradient-to-b ${
                      filmGradients[group.film]?.split(" ").slice(0, 1).join(" ") || "from-gold"
                    }`} />
                    <div>
                      <h3 className="font-mass text-sm sm:text-base text-ivory/90 uppercase tracking-wider">
                        {group.film}
                      </h3>
                      <p className="font-mono text-[10px] text-smoke/40">
                        {group.songs.length} track{group.songs.length > 1 ? "s" : ""} &middot; {group.songs[0].year}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {group.songs.map((song) => {
                      const globalIdx = findGlobalIndex(song.id);
                      const isCurrent = track?.id === song.id;
                      return (
                        <motion.button
                          key={song.id}
                          onClick={() => selectTrack(globalIdx)}
                          className={`w-full flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-xl text-left transition-all duration-200 group ${
                            isCurrent
                              ? "bg-gold/10 border border-gold/20"
                              : "hover:bg-charcoal/50 border border-transparent"
                          }`}
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.99 }}
                        >
                          <div className="w-8 flex-shrink-0 text-center">
                            {isCurrent && isPlaying ? (
                              <Visualizer isPlaying={true} />
                            ) : (
                              <span
                                className={`font-mono text-xs ${
                                  isCurrent ? "text-gold" : "text-smoke/30"
                                }`}
                              >
                                {String(globalIdx + 1).padStart(2, "0")}
                              </span>
                            )}
                          </div>

                          <div
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex-shrink-0 bg-gradient-to-br ${
                              filmGradients[song.film] || "from-gold/20 to-onyx"
                            } flex items-center justify-center`}
                          >
                            <Music className="h-4 w-4 text-ivory/40" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p
                              className={`font-mass text-sm truncate ${
                                isCurrent ? "text-gold" : "text-ivory"
                              }`}
                            >
                              {song.title}
                            </p>
                            <p className="font-mono text-[10px] text-smoke/50 truncate mt-0.5">
                              {song.composer}
                            </p>
                          </div>

                          <span className="font-mono text-[10px] text-smoke/40 flex-shrink-0">
                            {song.duration}
                          </span>

                          <div
                            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                              song.mood === "mass"
                                ? "bg-ember"
                                : song.mood === "romantic"
                                ? "bg-pink-400"
                                : song.mood === "party"
                                ? "bg-emerald-400"
                                : song.mood === "dance"
                                ? "bg-violet-400"
                                : "bg-sky-400"
                            }`}
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <AnimatePresence>
          {mobileExpanded && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute bottom-full left-0 right-0 bg-onyx/98 backdrop-blur-xl border-t border-charcoal px-5 pt-5 pb-24"
            >
              <div className="flex justify-center mb-4">
                <button
                  onClick={() => setMobileExpanded(false)}
                  className="w-10 h-1 rounded-full bg-smoke/30"
                />
              </div>

              <div className="flex justify-center mb-5">
                <div
                  className={`w-40 h-40 rounded-2xl bg-gradient-to-br ${
                    filmGradients[track?.film] || "from-gold/20 to-onyx"
                  } flex items-center justify-center border border-charcoal shadow-2xl`}
                >
                  <motion.div
                    animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                    transition={
                      isPlaying
                        ? { duration: 4, repeat: Infinity, ease: "linear" }
                        : { duration: 0.5 }
                    }
                  >
                    <Disc3 className="h-24 w-24 text-gold/30" strokeWidth={1} />
                  </motion.div>
                </div>
              </div>

              <div className="text-center mb-4">
                <h3 className="font-mass text-lg text-ivory truncate">{track?.title}</h3>
                <p className="font-mono text-xs text-smoke/60 mt-0.5">
                  {track?.film} &middot; {track?.composer}
                </p>
              </div>

              <div className="mb-4">
                <div
                  className="relative h-1.5 bg-charcoal rounded-full cursor-pointer overflow-hidden"
                  onClick={handleSeek}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-gold rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="font-mono text-[10px] text-smoke/50">{formatTime(currentTime)}</span>
                  <span className="font-mono text-[10px] text-smoke/50">{track?.duration}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-6">
                <button onClick={() => setShuffle(!shuffle)} className={`p-2 ${shuffle ? "text-gold" : "text-smoke/40"}`}>
                  <Shuffle size={18} />
                </button>
                <button onClick={playPrev} className="p-2 text-ivory/70">
                  <SkipBack size={22} fill="currentColor" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-14 h-14 rounded-full bg-gold flex items-center justify-center text-obsidian shadow-lg shadow-gold/30"
                >
                  {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-0.5" />}
                </button>
                <button onClick={playNext} className="p-2 text-ivory/70">
                  <SkipForward size={22} fill="currentColor" />
                </button>
                <button onClick={toggleRepeat} className={`p-2 ${repeatMode !== "off" ? "text-gold" : "text-smoke/40"}`}>
                  {repeatMode === "one" ? <Repeat1 size={18} /> : <Repeat size={18} />}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-onyx/95 backdrop-blur-xl border-t border-charcoal">
          <div className="h-0.5 bg-charcoal">
            <div className="h-full bg-gold transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>

          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setMobileExpanded(true)} className="flex items-center gap-3 flex-1 min-w-0">
              <div
                className={`w-10 h-10 rounded-lg flex-shrink-0 bg-gradient-to-br ${
                  filmGradients[track?.film] || "from-gold/20 to-onyx"
                } flex items-center justify-center`}
              >
                <Music className="h-4 w-4 text-ivory/50" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-mass text-sm text-ivory truncate">{track?.title}</p>
                <p className="font-mono text-[10px] text-smoke/50 truncate">{track?.film}</p>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <button onClick={playPrev} className="p-1.5 text-smoke/50 hover:text-ivory transition-colors">
                <SkipBack size={16} fill="currentColor" />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-9 h-9 rounded-full bg-gold flex items-center justify-center text-obsidian"
              >
                {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
              </button>
              <button onClick={playNext} className="p-1.5 text-smoke/50 hover:text-ivory transition-colors">
                <SkipForward size={16} fill="currentColor" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="h-20 md:hidden" />
    </div>
  );
}

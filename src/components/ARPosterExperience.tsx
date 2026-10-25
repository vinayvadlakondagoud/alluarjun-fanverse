"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Download,
  Share2,
  RotateCcw,
  Aperture,
  Sparkles,
  Image as ImageIcon,
  X,
  ChevronLeft,
} from "lucide-react";

interface PosterFrame {
  id: string;
  title: string;
  character: string;
  year: string;
  borderColor: string;
  glowColor: string;
  accentFrom: string;
  accentTo: string;
}

const frames: PosterFrame[] = [
  {
    id: "pushpa",
    title: "PUSHPA",
    character: "Pushpa Raj",
    year: "2021",
    borderColor: "#dc143c",
    glowColor: "rgba(220, 20, 60, 0.5)",
    accentFrom: "#dc143c",
    accentTo: "#8b0000",
  },
  {
    id: "ala",
    title: "ALA VAIKUNTHAPURRAMULOO",
    character: "Bantu",
    year: "2020",
    borderColor: "#d4a843",
    glowColor: "rgba(212, 168, 67, 0.5)",
    accentFrom: "#f0d68a",
    accentTo: "#b8922e",
  },
  {
    id: "race",
    title: "RACE GURRAM",
    character: "Lucky",
    year: "2014",
    borderColor: "#3498db",
    glowColor: "rgba(52, 152, 219, 0.5)",
    accentFrom: "#5dade2",
    accentTo: "#1a5276",
  },
  {
    id: "arya",
    title: "ARYA",
    character: "Arya",
    year: "2004",
    borderColor: "#e84393",
    glowColor: "rgba(232, 67, 147, 0.5)",
    accentFrom: "#fd79a8",
    accentTo: "#b83280",
  },
  {
    id: "surya",
    title: "NAA PERU SURYA",
    character: "Surya",
    year: "2018",
    borderColor: "#2ecc71",
    glowColor: "rgba(46, 204, 113, 0.5)",
    accentFrom: "#58d68d",
    accentTo: "#1e8449",
  },
];

function PosterFrameOverlay({
  frame,
  className = "",
}: {
  frame: PosterFrame;
  className?: string;
}) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{
        border: `3px solid ${frame.borderColor}`,
        borderRadius: "16px",
        boxShadow: `inset 0 0 40px ${frame.glowColor}, 0 0 30px ${frame.glowColor}`,
      }}
    >
      {/* Top title bar */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-center py-3"
        style={{
          background: `linear-gradient(180deg, ${frame.accentFrom}dd, ${frame.accentTo}00)`,
        }}
      >
        <span
          className="font-mass text-sm tracking-[0.3em] text-ivory drop-shadow-lg"
          style={{ textShadow: `0 0 10px ${frame.borderColor}` }}
        >
          {frame.title}
        </span>
      </div>

      {/* Bottom character bar */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-3"
        style={{
          background: `linear-gradient(0deg, ${frame.accentFrom}dd, ${frame.accentTo}00)`,
        }}
      >
        <span className="font-body text-xs tracking-wider text-ivory/90">
          {frame.character}
        </span>
        <span
          className="font-mono text-[10px] px-2 py-0.5 rounded-full border text-ivory/80"
          style={{ borderColor: `${frame.borderColor}88` }}
        >
          {frame.year}
        </span>
      </div>

      {/* Corner accents */}
      {[
        "top-2 left-2",
        "top-2 right-2 rotate-90",
        "bottom-2 left-2 -rotate-90",
        "bottom-2 right-2 rotate-180",
      ].map((pos, i) => (
        <div
          key={i}
          className={`absolute ${pos} w-6 h-6`}
          style={{
            borderTop: `2px solid ${frame.borderColor}`,
            borderLeft: `2px solid ${frame.borderColor}`,
          }}
        />
      ))}

      {/* Film grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] rounded-[16px]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

export default function ARPosterExperience() {
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [gallery, setGallery] = useState<
    { src: string; frame: PosterFrame; timestamp: number }[]
  >([]);
  const [showGallery, setShowGallery] = useState(false);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<{
    src: string;
    frame: PosterFrame;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setCameraError(null);
    } catch (err) {
      setCameraError(
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Camera access denied. Please allow camera permissions."
          : "Camera not available on this device."
      );
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    setIsCapturing(true);
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 400);

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const frame = frames[selectedFrame];

    const borderWidth = 6;
    ctx.strokeStyle = frame.borderColor;
    ctx.lineWidth = borderWidth;
    ctx.shadowColor = frame.glowColor;
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.roundRect(
      borderWidth / 2,
      borderWidth / 2,
      canvas.width - borderWidth,
      canvas.height - borderWidth,
      24
    );
    ctx.stroke();
    ctx.shadowBlur = 0;

    const topGrad = ctx.createLinearGradient(0, 0, 0, 70);
    topGrad.addColorStop(0, frame.accentFrom + "cc");
    topGrad.addColorStop(1, frame.accentTo + "00");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, canvas.width, 70);

    ctx.fillStyle = "#f5f0e8";
    ctx.font = `bold 22px "Anton", "Impact", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = frame.borderColor;
    ctx.shadowBlur = 12;
    ctx.fillText(frame.title, canvas.width / 2, 30);

    const botGrad = ctx.createLinearGradient(
      0,
      canvas.height - 60,
      0,
      canvas.height
    );
    botGrad.addColorStop(0, frame.accentTo + "00");
    botGrad.addColorStop(1, frame.accentFrom + "cc");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, canvas.height - 60, canvas.width, 60);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f5f0e8cc";
    ctx.font = '13px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(frame.character, 20, canvas.height - 28);

    ctx.fillStyle = "#f5f0e8cc";
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.fillText(frame.year, canvas.width - 20, canvas.height - 28);

    const cornerLen = 18;
    ctx.strokeStyle = frame.borderColor;
    ctx.lineWidth = 2;
    const corners = [
      [14, 14, 1, 1],
      [canvas.width - 14, 14, -1, 1],
      [14, canvas.height - 14, 1, -1],
      [canvas.width - 14, canvas.height - 14, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + cornerLen * dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + cornerLen * dx, cy);
      ctx.stroke();
    }

    const dataUrl = canvas.toDataURL("image/png", 0.92);
    setCapturedImage(dataUrl);
    setIsCapturing(false);
    setGallery((prev) => [
      { src: dataUrl, frame, timestamp: Date.now() },
      ...prev,
    ]);
  }, [selectedFrame]);

  const downloadImage = useCallback(() => {
    if (!capturedImage) return;
    const link = document.createElement("a");
    link.download = `allu-arjun-${frames[selectedFrame].id}-${Date.now()}.png`;
    link.href = capturedImage;
    link.click();
  }, [capturedImage, selectedFrame]);

  const shareImage = useCallback(async () => {
    if (!capturedImage || !navigator.share) return;
    try {
      const blob = await (await fetch(capturedImage)).blob();
      const file = new File([blob], `allu-arjun-${frames[selectedFrame].id}.png`, {
        type: "image/png",
      });
      await navigator.share({
        title: `Allu Arjun — ${frames[selectedFrame].title}`,
        text: `Check out my AR poster look as ${frames[selectedFrame].character}!`,
        files: [file],
      });
    } catch {
      // share cancelled
    }
  }, [capturedImage, selectedFrame]);

  return (
    <div className="relative min-h-screen bg-obsidian text-ivory overflow-hidden">
      {/* Background film grain */}
      <div className="fixed inset-0 opacity-[0.015] pointer-events-none z-0">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Flash effect */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[100] bg-ivory pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="relative z-10 pt-8 pb-4 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px flex-1 max-w-[60px] bg-gradient-to-r from-transparent to-gold/40" />
            <Aperture className="h-5 w-5 text-gold" />
            <div className="h-px flex-1 max-w-[60px] bg-gradient-to-l from-transparent to-gold/40" />
          </div>
          <h1 className="font-mass text-4xl sm:text-6xl tracking-tight text-ivory">
            AR POSTER
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.35em] text-smoke">
            Try on iconic looks of the Icon Star
          </p>
        </motion.div>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-3xl mx-auto px-4 pb-8">
        <AnimatePresence mode="wait">
          {!capturedImage ? (
            <motion.div
              key="camera"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
            >
              {/* Camera viewport */}
              <div className="relative mx-auto max-w-lg">
                <div
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-gold/20"
                  style={{
                    boxShadow: `0 0 40px ${frames[selectedFrame].glowColor}22, 0 20px 60px rgba(0,0,0,0.5)`,
                  }}
                >
                  {/* Video feed */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                      cameraActive ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      transform: "scaleX(-1)",
                      filter: "contrast(1.05) saturate(1.1)",
                    }}
                  />

                  {/* Poster frame overlay */}
                  {cameraActive && (
                    <motion.div
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4 }}
                    >
                      <PosterFrameOverlay frame={frames[selectedFrame]} />
                    </motion.div>
                  )}

                  {/* Fallback / guide */}
                  {!cameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-charcoal to-obsidian">
                      {cameraError ? (
                        <>
                          <Camera className="h-16 w-16 text-gold/40 mb-4" />
                          <p className="text-sm text-smoke text-center px-8 mb-2">
                            {cameraError}
                          </p>
                          <div className="mt-6 text-center">
                            <p className="font-mono text-xs text-gold/60 tracking-wider mb-1">
                              YOUR ICON STAR MOMENT
                            </p>
                            <p className="font-body text-sm text-smoke/50">
                              Grant camera access to try on looks
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="relative mb-6"
                          >
                            <div className="w-32 h-40 border-2 border-dashed border-gold/30 rounded-xl flex items-center justify-center">
                              <Camera className="h-10 w-10 text-gold/40" />
                            </div>
                            <motion.div
                              animate={{ opacity: [0.3, 0.8, 0.3] }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="absolute -top-2 -right-2"
                            >
                              <Sparkles className="h-5 w-5 text-gold/50" />
                            </motion.div>
                          </motion.div>
                          <p className="font-mono text-xs text-smoke/60 tracking-wider uppercase mb-1">
                            Position yourself in the center
                          </p>
                          <p className="font-body text-sm text-smoke/40">
                            Tap to capture your Icon Star moment
                          </p>
                        </>
                      )}

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={startCamera}
                        className="mt-8 px-8 py-3 rounded-full bg-gold text-obsidian font-mono text-sm tracking-wider uppercase hover:bg-gold-light transition-colors glow-gold"
                      >
                        {cameraError ? "Retry Camera" : "Enable Camera"}
                      </motion.button>
                    </div>
                  )}

                  {/* Film strip decorations on sides */}
                  {cameraActive && (
                    <>
                      <div className="absolute top-0 bottom-0 left-0 w-6 flex flex-col justify-between py-4 pointer-events-none">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <div
                            key={i}
                            className="w-3 h-2 mx-auto rounded-sm border border-gold/20 bg-obsidian/40"
                          />
                        ))}
                      </div>
                      <div className="absolute top-0 bottom-0 right-0 w-6 flex flex-col justify-between py-4 pointer-events-none">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <div
                            key={i}
                            className="w-3 h-2 mx-auto rounded-sm border border-gold/20 bg-obsidian/40"
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Capture button */}
                {cameraActive && (
                  <div className="flex justify-center mt-6">
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={capturePhoto}
                      disabled={isCapturing}
                      className="relative w-18 h-18 rounded-full border-3 border-gold bg-transparent flex items-center justify-center group"
                      style={{
                        boxShadow: `0 0 20px ${frames[selectedFrame].glowColor}44`,
                      }}
                    >
                      <span className="absolute inset-1 rounded-full bg-gold/10 group-hover:bg-gold/20 transition-colors" />
                      <span className="relative w-14 h-14 rounded-full bg-gold flex items-center justify-center shadow-lg">
                        <Camera className="h-6 w-6 text-obsidian" />
                      </span>
                    </motion.button>
                  </div>
                )}
              </div>

              {/* Frame selector */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-8"
              >
                <p className="text-center font-mono text-[10px] uppercase tracking-[0.3em] text-smoke/50 mb-4">
                  Choose Your Look
                </p>
                <div className="flex gap-3 overflow-x-auto pb-4 px-2 no-scrollbar justify-center">
                  {frames.map((frame, idx) => (
                    <motion.button
                      key={frame.id}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedFrame(idx)}
                      className={`relative flex-shrink-0 w-20 h-28 rounded-xl border-2 overflow-hidden transition-all duration-300 ${
                        selectedFrame === idx
                          ? "ring-2 ring-offset-2 ring-offset-obsidian"
                          : "opacity-60 hover:opacity-80"
                      }`}
                      style={{
                        borderColor: frame.borderColor,
                        ...(selectedFrame === idx
                          ? {
                              boxShadow: `0 0 20px ${frame.glowColor}`,
                              ["--tw-ring-color" as string]: frame.borderColor,
                            }
                          : {}),
                      }}
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(135deg, ${frame.accentFrom}33, ${frame.accentTo}33)`,
                        }}
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span
                          className="font-mass text-[8px] tracking-wider text-center leading-tight px-1"
                          style={{ color: frame.borderColor }}
                        >
                          {frame.title.length > 14
                            ? frame.title.slice(0, 14) + "..."
                            : frame.title}
                        </span>
                        <span className="font-mono text-[7px] text-ivory/50 mt-1">
                          {frame.year}
                        </span>
                      </div>
                      {/* Corner accents */}
                      {["top-1 left-1", "top-1 right-1", "bottom-1 left-1", "bottom-1 right-1"].map(
                        (pos, i) => (
                          <div
                            key={i}
                            className={`absolute ${pos} w-2.5 h-2.5`}
                            style={{
                              borderTop: `1px solid ${frame.borderColor}`,
                              borderLeft: i % 2 === 0 ? `1px solid ${frame.borderColor}` : "none",
                              borderRight: i % 2 === 1 ? `1px solid ${frame.borderColor}` : "none",
                              borderBottom: i >= 2 ? `1px solid ${frame.borderColor}` : "none",
                            }}
                          />
                        )
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            /* Captured image result */
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 20,
              }}
              className="flex flex-col items-center"
            >
              <div className="relative w-full max-w-lg">
                <div
                  className="relative rounded-2xl overflow-hidden"
                  style={{
                    boxShadow: `0 0 60px ${frames[selectedFrame].glowColor}33, 0 30px 80px rgba(0,0,0,0.6)`,
                  }}
                >
                  <img
                    src={capturedImage}
                    alt={`AR Poster — ${frames[selectedFrame].title}`}
                    className="w-full h-auto"
                  />
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 mt-6 justify-center flex-wrap">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={downloadImage}
                    className="flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-obsidian font-mono text-xs tracking-wider uppercase glow-gold"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </motion.button>
                  {typeof navigator !== "undefined" && "share" in navigator && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={shareImage}
                      className="flex items-center gap-2 px-6 py-3 rounded-full border border-gold/40 text-gold font-mono text-xs tracking-wider uppercase hover:bg-gold/10 transition-colors"
                    >
                      <Share2 className="h-4 w-4" />
                      Share
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCapturedImage(null)}
                    className="flex items-center gap-2 px-6 py-3 rounded-full border border-smoke/30 text-smoke font-mono text-xs tracking-wider uppercase hover:border-gold/40 hover:text-gold transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retake
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Gallery */}
        {gallery.length > 0 && !capturedImage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-12"
          >
            <button
              onClick={() => setShowGallery(!showGallery)}
              className="flex items-center gap-2 mx-auto mb-4 font-mono text-xs text-smoke hover:text-gold transition-colors uppercase tracking-widest"
            >
              <ImageIcon className="h-4 w-4" />
              Your Captures ({gallery.length})
            </button>

            <AnimatePresence>
              {showGallery && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {gallery.map((item, idx) => (
                      <motion.button
                        key={item.timestamp}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() =>
                          setSelectedGalleryImage({
                            src: item.src,
                            frame: item.frame,
                          })
                        }
                        className="relative aspect-[3/4] rounded-lg overflow-hidden border border-gold/10 hover:border-gold/30 transition-all group"
                      >
                        <img
                          src={item.src}
                          alt="Capture"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-obsidian/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="font-mono text-[9px] text-gold uppercase tracking-widest">
                            View
                          </span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Gallery lightbox */}
      <AnimatePresence>
        {selectedGalleryImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/95 backdrop-blur-sm p-4"
            onClick={() => setSelectedGalleryImage(null)}
          >
            <button
              onClick={() => setSelectedGalleryImage(null)}
              className="absolute top-6 right-6 z-50 rounded-full bg-ivory/10 p-2 text-ivory hover:bg-ivory/20 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full"
            >
              <img
                src={selectedGalleryImage.src}
                alt="Capture"
                className="w-full h-auto rounded-xl"
                style={{
                  boxShadow: `0 0 40px ${selectedGalleryImage.frame.glowColor}33`,
                }}
              />
              <div className="mt-4 text-center">
                <p className="font-mono text-xs text-smoke uppercase tracking-widest">
                  {selectedGalleryImage.frame.title} —{" "}
                  {selectedGalleryImage.frame.character}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

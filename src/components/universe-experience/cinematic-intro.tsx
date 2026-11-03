"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { motion, AnimatePresence } from "framer-motion";
import {
  EarthModel,
  InfinityParticleBlast,
  IntroPhase,
  ActiveWorldTheme,
  FINALE_START,
} from "./earth-model";
import { CosmicStarfield } from "./cosmic-starfield";

interface CinematicIntroProps {
  onComplete?: () => void;
  scrollProgress?: number;
  hasScrolled?: boolean;
  onScrollPromptClick?: () => void;
}

export function CinematicIntro({
  onComplete,
  scrollProgress = 0,
  hasScrolled = false,
  onScrollPromptClick,
}: CinematicIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>("infinity-form");
  const [activeWorld, setActiveWorld] = useState<ActiveWorldTheme | null>(null);
  const qLetterRef = useRef<HTMLSpanElement | null>(null);

  const hasRunRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    const tFlow = setTimeout(() => {
      setPhase("infinity-flow");
    }, 2400);

    const tText = setTimeout(() => {
      setPhase("text-intro");
    }, 3600);

    const tSpawnQ = setTimeout(() => {
      setPhase("spawn-in-q");
    }, 4800);

    const tEmerge = setTimeout(() => {
      setPhase("emerge-from-q");
    }, 5700);

    const tReady = setTimeout(() => {
      setPhase("ready-to-scroll");
      onCompleteRef.current?.();
    }, 7100);

    return () => {
      clearTimeout(tFlow);
      clearTimeout(tText);
      clearTimeout(tSpawnQ);
      clearTimeout(tEmerge);
      clearTimeout(tReady);
    };
  }, []);

  const prefixLetters = ["S", "r", "u", "s", "t", "I"];
  const showTypography =
    phase === "text-intro" ||
    phase === "spawn-in-q" ||
    phase === "emerge-from-q" ||
    phase === "ready-to-scroll";
  const isEarthExpanded =
    phase === "emerge-from-q" || phase === "ready-to-scroll";

  const showAmbientAtmosphere =
    phase === "emerge-from-q" || phase === "ready-to-scroll";

  const isFinaleOrStorylane = scrollProgress > FINALE_START;
  const dimOpacity = isFinaleOrStorylane
    ? Math.max(0, 0.42 - (scrollProgress - FINALE_START) * 5.0)
    : Math.max(0, Math.min((scrollProgress - 0.03) * 3.5, 0.42));

  // Solid theme atmosphere filling the background when a service world is active
  const earthFocalX =
    activeWorld?.earthSide === "left"
      ? "28%"
      : activeWorld?.earthSide === "right"
      ? "72%"
      : "50%";

  return (
    <div className="fixed inset-0 z-0 overflow-hidden select-none bg-[#000000]">
      {/* Base Obsidian Radial Atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{
          opacity: showAmbientAtmosphere ? 1 : 0,
          background:
            "radial-gradient(circle at 50% 56%, rgba(28, 42, 78, 0.28) 0%, rgba(7, 10, 19, 0.85) 48%, #000000 100%)",
        }}
      />

      {/* Solid Theme Atmosphere Filling the Background */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-700 ease-out"
        style={{
          opacity: activeWorld ? 0.98 : 0,
          background: activeWorld
            ? `radial-gradient(circle at ${earthFocalX} 52%, ${activeWorld.primary}65 0%, ${activeWorld.secondary}45 42%, #020308 85%)`
            : "none",
        }}
      />

      {/* Atmospheric Rim Glow Behind Earth Top Pole */}
      <div
        className="absolute top-[36%] -translate-x-1/2 w-[360px] h-[200px] rounded-full blur-[85px] pointer-events-none transition-all duration-700"
        style={{
          left: earthFocalX,
          backgroundColor: activeWorld?.primary ?? "rgba(56, 189, 248, 0.25)",
          opacity: showAmbientAtmosphere ? 0.52 : 0,
        }}
      />

      {/* Flowing Liquid Silver Water-Ribbon Waves */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-1000"
        style={{ opacity: showAmbientAtmosphere ? 0.6 : 0 }}
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="silverRibbon1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
            <stop offset="50%" stopColor="rgba(148,163,184,0.16)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <linearGradient id="silverRibbon2" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="rgba(226,232,240,0.45)" />
            <stop offset="55%" stopColor="rgba(148,163,184,0.14)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <path
          d="M-80 340 C 120 290, 240 120, 310 -60"
          stroke="url(#silverRibbon1)"
          strokeWidth="1.6"
        />
        <path
          d="M-100 390 C 150 320, 270 150, 360 -60"
          stroke="url(#silverRibbon1)"
          strokeWidth="0.8"
        />
        <path
          d="M-60 280 C 90 240, 190 90, 260 -60"
          stroke="url(#silverRibbon1)"
          strokeWidth="0.6"
        />
        <path
          d="M880 960 C 1060 830, 1210 640, 1520 520"
          stroke="url(#silverRibbon2)"
          strokeWidth="1.8"
        />
        <path
          d="M940 960 C 1120 820, 1260 680, 1520 580"
          stroke="url(#silverRibbon2)"
          strokeWidth="0.9"
        />
        <path
          d="M820 960 C 1010 850, 1180 600, 1520 460"
          stroke="url(#silverRibbon2)"
          strokeWidth="0.7"
        />
      </svg>

      {/* PERSISTENT INTERACTIVE 3D CANVAS */}
      <div className="fixed inset-0 z-10 w-screen h-screen pointer-events-auto">
        <Canvas
          camera={{ position: [0, 0, 2.8], fov: 45 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={2.4} />
          <directionalLight
            position={[5, 4, 5]}
            intensity={4.4}
            color="#f8fafc"
          />
          <directionalLight
            position={[-4, -2, 3]}
            intensity={2.1}
            color={activeWorld?.primary ?? "#cbd5e1"}
          />
          <directionalLight
            position={[0, 5, -4]}
            intensity={3.0}
            color={activeWorld?.secondary ?? "#38bdf8"}
          />
          <Suspense fallback={null}>
            {showTypography && <CosmicStarfield />}
            <InfinityParticleBlast phase={phase} />
            <EarthModel
              phase={phase}
              qElementRef={qLetterRef}
              scrollProgress={scrollProgress}
              onActiveWorldChange={setActiveWorld}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Subtle Scroll Dimming Veil */}
      <div
        className="fixed inset-0 z-20 bg-black pointer-events-none transition-opacity duration-300"
        style={{ opacity: dimOpacity }}
      />

      {/* SrustIQ Center Title & Subtitle — Disappears as soon as user scrolls down */}
      <AnimatePresence>
        {showTypography && !hasScrolled && (
          <motion.div
            initial={{ y: 0, scale: 0.75, opacity: 0 }}
            animate={
              isEarthExpanded
                ? { y: "-30vh", scale: 1, opacity: 1 }
                : { y: "0vh", scale: 0.8, opacity: 1 }
            }
            exit={{
              opacity: 0,
              y: "-38vh",
              scale: 0.94,
              filter: "blur(12px)",
              transition: { duration: 0.55, ease: "easeInOut" },
            }}
            transition={{
              duration: 1.4,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="fixed inset-0 z-30 flex flex-col items-center justify-center pointer-events-none"
          >
            <div className="flex flex-col items-center">
              <motion.h1
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.065, delayChildren: 0.05 },
                  },
                }}
                className="font-display font-bold text-5xl sm:text-6xl md:text-7xl tracking-tight flex items-baseline justify-center select-none"
              >
                {prefixLetters.map((char, index) => (
                  <motion.span
                    key={index}
                    variants={{
                      hidden: {
                        opacity: 0,
                        y: 35,
                        rotateY: 80,
                        scale: 0.6,
                        filter: "blur(14px)",
                      },
                      visible: {
                        opacity: 1,
                        y: 0,
                        rotateY: 0,
                        scale: 1,
                        filter: "blur(0px)",
                      },
                    }}
                    transition={{ type: "spring", stiffness: 320, damping: 16 }}
                    className="inline-block bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(255,255,255,0.18)] px-[1px]"
                  >
                    {char}
                  </motion.span>
                ))}

                <motion.span
                  ref={qLetterRef}
                  variants={{
                    hidden: {
                      opacity: 0,
                      scale: 0.3,
                      rotate: -90,
                      filter: "blur(18px)",
                    },
                    visible: {
                      opacity: 1,
                      scale: 1,
                      rotate: 0,
                      filter: "blur(0px)",
                    },
                  }}
                  transition={{ type: "spring", stiffness: 320, damping: 16 }}
                  className="inline-block relative bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(255,255,255,0.18)] px-[1px]"
                >
                  Q
                  <AnimatePresence>
                    {phase === "spawn-in-q" && (
                      <motion.span
                        initial={{ scale: 0.2, opacity: 1 }}
                        animate={{ scale: 2.6, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="absolute inset-0 m-auto w-10 h-10 rounded-full border-2 border-slate-200 pointer-events-none"
                      />
                    )}
                  </AnimatePresence>
                </motion.span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={
                  isEarthExpanded
                    ? { opacity: 0.85, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: 1.0, ease: "easeOut" }}
                className="text-slate-300/90 text-[10px] sm:text-xs font-mono uppercase tracking-[0.34em] mt-2.5 text-center px-4"
              >
                INTELLIGENT CREATION. THE CREATION OF INTELLIGENCE.
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* "Scroll down to explore" */}
      <AnimatePresence>
        {phase === "ready-to-scroll" && !hasScrolled && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="absolute inset-x-0 bottom-4 sm:bottom-6 z-40 flex justify-center pointer-events-none"
          >
            <button
              onClick={onScrollPromptClick}
              className="flex flex-col items-center gap-2 pointer-events-auto group cursor-pointer"
            >
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.32em] text-slate-300/90 group-hover:text-white transition-colors">
                Scroll down to explore
              </span>
              <div className="w-5 h-8 rounded-full border border-white/25 group-hover:border-white/60 bg-white/[0.03] backdrop-blur-md flex items-start justify-center p-1 transition-colors">
                <motion.div
                  animate={{ y: [0, 10, 0], opacity: [1, 0.25, 1] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-1 h-2 rounded-full bg-slate-200"
                />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
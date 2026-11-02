"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { motion, AnimatePresence } from "framer-motion";
import { EarthModel, IntroPhase } from "./earth-model";
import { CosmicStarfield } from "./cosmic-starfield";

interface CinematicIntroProps {
  onComplete: () => void;
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>("text-intro");

  const qLetterRef = useRef<HTMLSpanElement | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Trigger exit to homepage smoothly
  const triggerScrollExit = useCallback(() => {
    setPhase((prev) => {
      if (prev === "exiting" || prev !== "ready-to-scroll") return prev;
      setTimeout(() => {
        onComplete();
      }, 950); // Silky smooth transition duration
      return "exiting";
    });
  }, [onComplete]);

  // Choreography Timeline
  useEffect(() => {
    // 1.1s: Earth ignites right inside the circular bowl of "Q"
    const t1 = setTimeout(() => {
      setPhase("spawn-in-q");
    }, 1100);

    // 2.0s: Earth launches out of "Q" while SrustIQ MAXIMIZES
    const t2 = setTimeout(() => {
      setPhase("emerge-from-q");
    }, 2000);

    // 3.8s: Earth fully settles into orbit -> "Scroll down" prompt unlocks
    const t3 = setTimeout(() => {
      setPhase("ready-to-scroll");
    }, 3800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Listen for user Scroll Down AFTER Earth has settled down
  useEffect(() => {
    if (phase !== "ready-to-scroll") return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 8) {
        triggerScrollExit();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const deltaY = touchStartY.current - e.touches[0].clientY;
      if (deltaY > 15) {
        triggerScrollExit();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        triggerScrollExit();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [phase, triggerScrollExit]);

  const prefixLetters = ["S", "r", "u", "s", "t", "I"];
  const isEarthExpanded =
    phase === "emerge-from-q" || phase === "ready-to-scroll" || phase === "exiting";

  return (
    <AnimatePresence>
      {phase !== "exiting" && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.06, filter: "blur(16px)" }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden select-none bg-[#05050B] cosmic-grid"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, #131836 0%, #0B0F1A 48%, #05050B 100%)",
          }}
        >
          {/* Ambient Cosmic Depth */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-srustiq-violet/15 blur-[150px]" />
            <div className="absolute bottom-1/4 right-1/3 w-[450px] h-[450px] rounded-full bg-aurora-blue/12 blur-[150px]" />
          </div>

          {/* Skip Intro Button */}
          <button
            onClick={() => {
              setPhase("ready-to-scroll");
              triggerScrollExit();
            }}
            className="absolute top-8 right-8 z-50 px-4 py-2 rounded-full text-xs font-medium text-secondary hover:text-primary bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all cursor-pointer"
          >
            Skip Intro &rarr;
          </button>

          {/* FULLSCREEN 3D CANVAS */}
          <div className="fixed inset-0 z-30 w-screen h-screen pointer-events-none">
            <Canvas
              camera={{ position: [0, 0, 2.8], fov: 45 }}
              gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
              style={{ background: "transparent" }}
            >
              <ambientLight intensity={2.4} />
              <directionalLight position={[6, 4, 5]} intensity={4.2} color="#ffffff" />
              <directionalLight position={[-5, -2, -4]} intensity={1.5} color="#8B7CFF" />
              <Suspense fallback={null}>
                <CosmicStarfield />
                <EarthModel phase={phase} qElementRef={qLetterRef} />
              </Suspense>
            </Canvas>
          </div>

          {/* SrustIQ Typography & Caption (Non-overlapping layout with gap) */}
          <motion.div
            initial={{ y: 0, scale: 0.68 }}
            animate={
              isEarthExpanded
                ? { y: "27vh", scale: 1.15 }
                : { y: 0, scale: 0.68 }
            }
            transition={{
              duration: 1.5,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-40 flex flex-col items-center justify-center pointer-events-auto"
          >
            {/* Glowing Horizon Laser Line */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={
                isEarthExpanded
                  ? { scaleX: 1.35, opacity: 0.85 }
                  : { scaleX: 0.6, opacity: 0.4 }
              }
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -bottom-4 w-64 sm:w-96 h-[2px] bg-gradient-to-r from-transparent via-aurora-blue to-transparent blur-[1px] pointer-events-none"
            />

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.07, delayChildren: 0.08 },
                },
              }}
              style={{ perspective: "1200px" }}
              className="font-display font-bold text-5xl sm:text-7xl md:text-8xl flex items-baseline justify-center cursor-default"
            >
              {prefixLetters.map((char, index) => (
                <motion.span
                  key={index}
                  variants={{
                    hidden: {
                      opacity: 0,
                      y: 45,
                      rotateY: 90,
                      scale: 0.5,
                      filter: "blur(16px)",
                    },
                    visible: {
                      opacity: 1,
                      y: 0,
                      rotateY: 0,
                      scale: 1,
                      filter: "blur(0px)",
                    },
                  }}
                  whileHover={{
                    y: -16,
                    scale: 1.18,
                    color: "#5AC8FA",
                    textShadow: "0 0 25px rgba(90,200,250,0.8)",
                  }}
                  transition={{ type: "spring", stiffness: 350, damping: 14 }}
                  className="inline-block text-gradient-srustiq px-0.5"
                >
                  {char}
                </motion.span>
              ))}

              {/* Portal Letter "Q" */}
              <motion.span
                ref={qLetterRef}
                variants={{
                  hidden: {
                    opacity: 0,
                    scale: 0.3,
                    rotate: -90,
                    filter: "blur(20px)",
                  },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                    filter: "blur(0px)",
                  },
                }}
                whileHover={{
                  y: -16,
                  scale: 1.18,
                  color: "#5AC8FA",
                  textShadow: "0 0 30px rgba(90,200,250,0.9)",
                }}
                transition={{ type: "spring", stiffness: 350, damping: 14 }}
                className="inline-block relative text-gradient-srustiq px-0.5 cursor-pointer"
              >
                Q
                <AnimatePresence>
                  {phase === "spawn-in-q" && (
                    <motion.span
                      initial={{ scale: 0.2, opacity: 1 }}
                      animate={{ scale: 2.6, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="absolute inset-0 m-auto w-10 h-10 rounded-full border-2 border-aurora-blue pointer-events-none"
                    />
                  )}
                </AnimatePresence>
              </motion.span>
            </motion.h1>

            {/* Subtitle with proper non-overlapping vertical margin */}
            <motion.p
              initial={{ opacity: 0, y: 14, letterSpacing: "0.08em" }}
              animate={
                isEarthExpanded
                  ? { opacity: 1, y: 0, letterSpacing: "0.34em", scale: 1.05 }
                  : { opacity: 0.85, y: 0, letterSpacing: "0.14em", scale: 0.95 }
              }
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="text-secondary text-[11px] sm:text-xs uppercase mt-5 font-medium pointer-events-none"
            >
              One Universe. Infinite Intelligence.
            </motion.p>
          </motion.div>

          {/* "Scroll Down" Interactive Note at Bottom (Separated cleanly from caption) */}
          <AnimatePresence>
            {phase === "ready-to-scroll" && (
              <motion.button
                onClick={triggerScrollExit}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="absolute bottom-6 sm:bottom-8 z-50 flex flex-col items-center gap-2 cursor-pointer group pointer-events-auto"
              >
                <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.3em] text-secondary group-hover:text-primary transition-colors">
                  Scroll down
                </span>

                <div className="w-5 h-8 rounded-full border border-white/25 group-hover:border-aurora-blue/70 flex items-start justify-center p-1 transition-colors">
                  <motion.div
                    animate={{ y: [0, 10, 0], opacity: [1, 0.3, 1] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-1 h-2 rounded-full bg-aurora-blue"
                  />
                </div>
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
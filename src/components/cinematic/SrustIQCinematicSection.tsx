"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { CosmicStarfield } from "@/components/universe-experience/cosmic-starfield";
import { FrameSequence } from "./FrameSequence";
import { AudioController } from "./AudioController";
import { AtlasModel, NINE_DESTINATIONS_META } from "./three/AtlasModel";
import { WorldEnvironment } from "./three/WorldEnvironment";
import { CameraRig } from "./three/CameraRig";

interface ChapterMeta {
  code: string;
  timecode: string;
  label: string;
  title: string;
  subtitle: string;
  accent: string;
  bgTone: string;
  frameFolder?: string;
  href?: string;
  isExternal?: boolean;
}

const CHAPTERS: ChapterMeta[] = [
  {
    code: "CH 01",
    timecode: "00:00 — 00:12",
    label: "THE AWAKENING",
    title: "THE ATLAS OF NINE WORLDS",
    subtitle: "Beyond Products. A Universe of Possibilities.",
    accent: "#38bdf8",
    bgTone: "radial-gradient(circle at 50% 45%, rgba(14, 165, 233, 0.22) 0%, rgba(3, 7, 18, 0.96) 75%)",
    frameFolder: "/cinematic/frames/ch01_awakening",
  },
  {
    code: "CH 02",
    timecode: "00:12 — 00:24",
    label: "THE QUESTION",
    title: "Every World Begins With a Possibility",
    subtitle: "Where innovation meets human purpose.",
    accent: "#2dd4bf",
    bgTone: "radial-gradient(circle at 50% 50%, rgba(20, 184, 166, 0.18) 0%, rgba(3, 7, 18, 0.96) 75%)",
    frameFolder: "/cinematic/frames/ch02_question",
  },
  {
    code: "CH 03",
    timecode: "00:24 — 00:36",
    label: "THE ATLAS APPEARS",
    title: "The Ancient Atlas Opens",
    subtitle: "Nine destinations carved in light.",
    accent: "#f59e0b",
    bgTone: "radial-gradient(circle at 50% 55%, rgba(217, 119, 6, 0.22) 0%, rgba(3, 7, 18, 0.96) 75%)",
    frameFolder: "/cinematic/frames/ch03_atlas",
  },
  {
    code: "CH 04",
    timecode: "00:36 — 00:45",
    label: "THE NINE DESTINATIONS",
    title: "Nine Coordinates Illuminate",
    subtitle: "Approaching Destination 01",
    accent: "#fbbf24",
    bgTone: "radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.24) 0%, rgba(3, 7, 18, 0.96) 75%)",
    frameFolder: "/cinematic/frames/ch04_map",
  },
  // CHAPTERS 05–13: THE NINE WORLDS
  {
    code: "WORLD 01 / 09",
    timecode: "00:45 — 00:53",
    label: "EDUCATION WORLD",
    title: "pArI",
    subtitle: "Intelligent learning spaces where curiosity finds its companion.",
    accent: "#0ea5e9",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(14, 165, 233, 0.34) 0%, rgba(4, 24, 42, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world01_education",
    href: "https://pari-inuo.onrender.com/",
    isExternal: true,
  },
  {
    code: "WORLD 02 / 09",
    timecode: "00:53 — 01:01",
    label: "SAFETY WORLD",
    title: "NAYANK",
    subtitle: "Smart urban infrastructure and structured investigation intelligence.",
    accent: "#3b82f6",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(59, 130, 246, 0.32) 0%, rgba(10, 18, 46, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world02_safety",
    href: "https://nayank.vercel.app/",
    isExternal: true,
  },
  {
    code: "WORLD 03 / 09",
    timecode: "01:01 — 01:08",
    label: "GIFTS WORLD",
    title: "SAKHII",
    subtitle: "A creative marketplace of meaningful gifts and custom stationery.",
    accent: "#f43f5e",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(244, 63, 94, 0.30) 0%, rgba(38, 10, 24, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world03_gifts",
    href: "/universe/sakhii",
  },
  {
    code: "WORLD 04 / 09",
    timecode: "01:08 — 01:16",
    label: "FOOD WORLD",
    title: "pArI Shuddhi",
    subtitle: "Fresh green dairy landscapes and dependable household nourishment.",
    accent: "#10b981",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.32) 0%, rgba(4, 32, 24, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world04_food",
    href: "/universe/pari-shuddhi",
  },
  {
    code: "WORLD 05 / 09",
    timecode: "01:16 — 01:24",
    label: "TRAVEL WORLD",
    title: "Sanchari",
    subtitle: "Soaring across mountain horizons, hidden roads, and living cultures.",
    accent: "#f97316",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(249, 115, 22, 0.32) 0%, rgba(38, 18, 6, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world05_travel",
    href: "/universe/sanchari",
  },
  {
    code: "WORLD 06 / 09",
    timecode: "01:24 — 01:31",
    label: "PLACES WORLD",
    title: "Real Estate Intelligence",
    subtitle: "Modern architecture and map-integrated property discovery.",
    accent: "#eab308",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(234, 179, 8, 0.28) 0%, rgba(28, 24, 8, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world06_places",
    href: "/universe/real-estate-intelligence",
  },
  {
    code: "WORLD 07 / 09",
    timecode: "01:31 — 01:39",
    label: "WOMEN EMPOWERMENT WORLD",
    title: "Srustiki Moolam",
    subtitle: "Skill development, entrepreneurship, and self-reliance in action.",
    accent: "#14b8a6",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(20, 184, 166, 0.32) 0%, rgba(6, 30, 28, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world07_empowerment",
    href: "/universe/srustiki-moolam",
  },
  {
    code: "WORLD 08 / 09",
    timecode: "01:39 — 01:46",
    label: "ESSENTIALS WORLD",
    title: "pArI CRM & POS",
    subtitle: "Connected retail commerce, live inventory, and everyday operations.",
    accent: "#6366f1",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.32) 0%, rgba(16, 14, 42, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world08_essentials",
    href: "/universe/pari-crm-pos",
  },
  {
    code: "WORLD 09 / 09",
    timecode: "01:46 — 01:54",
    label: "VISION WORLD",
    title: "VisionAI",
    subtitle: "Computer vision and intelligent monitoring across modern cities.",
    accent: "#22c55e",
    bgTone: "radial-gradient(circle at 50% 42%, rgba(34, 197, 94, 0.30) 0%, rgba(6, 28, 16, 0.95) 80%)",
    frameFolder: "/cinematic/frames/world09_vision",
    href: "/universe/visionai",
  },
  // CHAPTER 14 & 15: UNITY & FINAL REVEAL
  {
    code: "CH 14",
    timecode: "01:54 — 02:20",
    label: "THE UNITY",
    title: "Nine Worlds. One Interconnected Ecosystem.",
    subtitle: "Every destination connected through the Atlas of SrustIQ.",
    accent: "#38bdf8",
    bgTone: "radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.28) 0%, rgba(3, 7, 18, 0.96) 78%)",
    frameFolder: "/cinematic/frames/ch14_unity",
  },
  {
    code: "CH 15",
    timecode: "02:20 — 02:30",
    label: "THE FINAL REVEAL",
    title: "SRUSTIQ",
    subtitle: "One Universe. Infinite Possibilities.",
    accent: "#f8fafc",
    bgTone: "radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.22) 0%, rgba(3, 7, 18, 0.98) 78%)",
    frameFolder: "/cinematic/frames/ch15_finale",
    href: "/universe",
  },
];

export function SrustIQCinematicSection({
  onActiveChange,
}: {
  onActiveChange?: (active: boolean) => void;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let rafId: number;

    const updateScrollProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) return;

      const raw = -rect.top / totalScrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);

      const currentlyInStage =
        rect.top <= window.innerHeight * 0.35 &&
        rect.bottom >= window.innerHeight * 0.65;
      setIsActive((prev) => {
        if (prev !== currentlyInStage) {
          onActiveChange?.(currentlyInStage);
        }
        return currentlyInStage;
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollProgress);
    };

    updateScrollProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [onActiveChange]);

  // Determine active chapter & active world index from master scroll progress (0.0 -> 1.0)
  let activeChapterIdx = 0;
  let activeWorldIndex = -1;
  let worldLocalProgress = 0;

  if (progress < 0.08) {
    activeChapterIdx = 0;
  } else if (progress < 0.16) {
    activeChapterIdx = 1;
  } else if (progress < 0.28) {
    activeChapterIdx = 2;
  } else if (progress < 0.36) {
    activeChapterIdx = 3;
  } else if (progress < 0.86) {
    const worldSpan = (progress - 0.36) / 0.50;
    const rawWorld = Math.min(8.999, Math.max(0, worldSpan * 9));
    activeWorldIndex = Math.floor(rawWorld);
    worldLocalProgress = rawWorld - activeWorldIndex;
    activeChapterIdx = 4 + activeWorldIndex;
  } else if (progress < 0.94) {
    activeChapterIdx = 13;
  } else {
    activeChapterIdx = 14;
  }

  const currentChapter = CHAPTERS[activeChapterIdx] || CHAPTERS[0];

  return (
    <section
      ref={containerRef}
      aria-label="SrustIQ — The Atlas of Nine Worlds Cinematic Experience"
      className="relative w-full h-[1100vh] select-none pointer-events-auto"
    >
      {/* Pinned Fullscreen Widescreen Movie Viewport */}
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden bg-[#02040a]">
        {/* Dynamic Environmental Lighting Backdrop */}
        <div
          className="absolute inset-0 transition-all duration-700 pointer-events-none"
          style={{ background: currentChapter.bgTone }}
        />

        {/* Optional WebP Frame Sequence Scrubber Layer (Renders when frames are placed in /public/cinematic/frames/) */}
        <FrameSequence
          folderPath={currentChapter.frameFolder}
          frameCount={48}
          progress={activeWorldIndex !== -1 ? worldLocalProgress : progress}
          opacity={0.45}
        />

        {/* Shared Single Real-Time 3D Cinematography Canvas */}
        <div className="absolute inset-0 z-10">
          <Canvas
            shadows
            camera={{ position: [0, 0.2, 3.8], fov: 42 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "high-performance",
            }}
          >
            <ambientLight intensity={1.9} />
            <directionalLight
              position={[6, 8, 5]}
              intensity={4.2}
              color="#fffbeb"
              castShadow
            />
            <directionalLight
              position={[-5, 3, -4]}
              intensity={2.4}
              color={currentChapter.accent}
            />
            <pointLight
              position={[0, 0.4, 0.2]}
              intensity={2.8}
              color={currentChapter.accent}
              distance={6}
            />

            <Suspense fallback={null}>
              <CosmicStarfield />
              <CameraRig
                progress={progress}
                activeWorldIndex={activeWorldIndex}
                worldLocalProgress={worldLocalProgress}
              />
              <AtlasModel progress={progress} />
              <WorldEnvironment
                progress={progress}
                activeWorldIndex={activeWorldIndex}
                worldLocalProgress={worldLocalProgress}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* Widescreen Anamorphic Cinema Letterbox Bars */}
        <div className="absolute top-0 left-0 right-0 h-12 sm:h-14 bg-gradient-to-b from-black/90 to-transparent z-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-28 bg-gradient-to-t from-black/95 via-black/60 to-transparent z-20 pointer-events-none" />

        {/* Minimal Top Cinema HUD (Timecode, World Dots & Optional Audio Control) */}
        <div
          className="absolute top-20 sm:top-24 left-6 sm:left-12 right-6 sm:right-12 z-30 flex items-center justify-between pointer-events-none transition-opacity duration-500"
          style={{ opacity: isActive ? 1 : 0 }}
        >
          <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-black/50 border border-white/15 backdrop-blur-xl">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: currentChapter.accent,
                boxShadow: `0 0 10px ${currentChapter.accent}`,
              }}
            />
            <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-white">
              {currentChapter.code}
            </span>
            <span className="text-white/25 text-xs">|</span>
            <span className="text-[10px] font-mono tracking-[0.2em] text-slate-300">
              {currentChapter.timecode}
            </span>
          </div>

          {/* 9 Worlds Minimal Timeline Dots */}
          <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-full bg-black/45 border border-white/10 backdrop-blur-xl">
            {NINE_DESTINATIONS_META.map((d, idx) => {
              const isCurrent = activeWorldIndex === idx;
              return (
                <span
                  key={d.id}
                  title={`${d.world} — ${d.name}`}
                  className="transition-all duration-300 rounded-full"
                  style={{
                    width: isCurrent ? "22px" : "6px",
                    height: "6px",
                    backgroundColor: isCurrent
                      ? d.color
                      : "rgba(255,255,255,0.22)",
                    boxShadow: isCurrent ? `0 0 10px ${d.color}` : "none",
                  }}
                />
              );
            })}
          </div>

          <AudioController
            activeChapterIndex={activeChapterIdx}
            isBookOpening={progress >= 0.16 && progress <= 0.34}
          />
        </div>

        {/* STRICTLY MINIMAL FILM LOWER-THIRD CAPTION (Secondary to Visuals — Zero Text Cards/Paragraphs) */}
        <div className="absolute bottom-7 sm:bottom-9 left-6 sm:left-12 right-6 sm:right-12 z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
          <div className="space-y-1 max-w-xl">
            <span
              className="block text-[10px] font-mono uppercase tracking-[0.34em]"
              style={{ color: currentChapter.accent }}
            >
              {currentChapter.label}
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
              {currentChapter.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300/90 font-normal">
              {currentChapter.subtitle}
            </p>
          </div>

          {/* Subtle Action Pill When Inside a Product World or Final Reveal */}
          <div className="flex items-center gap-4 pointer-events-auto">
            {currentChapter.href &&
              (currentChapter.isExternal ? (
                <a
                  href={currentChapter.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ borderColor: `${currentChapter.accent}80` }}
                  className="px-5 py-2.5 rounded-full bg-black/60 hover:bg-white/10 border text-[11px] font-mono uppercase tracking-[0.24em] text-white backdrop-blur-xl transition-all"
                >
                  Launch {currentChapter.title} &#8599;
                </a>
              ) : (
                <Link
                  href={currentChapter.href}
                  style={{ borderColor: `${currentChapter.accent}80` }}
                  className="px-5 py-2.5 rounded-full bg-black/60 hover:bg-white/10 border text-[11px] font-mono uppercase tracking-[0.24em] text-white backdrop-blur-xl transition-all"
                >
                  Explore {currentChapter.title} &rarr;
                </Link>
              ))}
          </div>
        </div>

        {/* Bottom 2px Master Film Scrubber Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10 z-30 pointer-events-none">
          <div
            className="h-full transition-all duration-75"
            style={{
              width: `${progress * 100}%`,
              backgroundColor: currentChapter.accent,
              boxShadow: `0 0 12px ${currentChapter.accent}`,
            }}
          />
        </div>
      </div>
    </section>
  );
}
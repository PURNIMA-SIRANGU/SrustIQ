"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CinematicIntro } from "@/components/universe-experience/cinematic-intro";
import { WorldStage } from "@/components/universe-experience/earth-model";

function GlossyCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let mouseX = -100;
    let mouseY = -100;
    let glowX = -100;
    let glowY = -100;
    let rafId: number;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
    };

    const handleLeaveWindow = (e: MouseEvent) => {
      if (!e.relatedTarget && !(e as unknown as { toElement?: Node }).toElement) {
        setVisible(false);
      }
    };

    const handleBlur = () => setVisible(false);

    const animateGlow = () => {
      glowX += (mouseX - glowX) * 0.15;
      glowY += (mouseY - glowY) * 0.15;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowX - 18}px, ${glowY - 18}px, 0)`;
      }
      rafId = requestAnimationFrame(animateGlow);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", () => setVisible(false));
    window.addEventListener("mouseout", handleLeaveWindow);
    window.addEventListener("blur", handleBlur);
    rafId = requestAnimationFrame(animateGlow);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseout", handleLeaveWindow);
      window.removeEventListener("blur", handleBlur);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block transition-opacity duration-150"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        ref={glowRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full bg-white/[0.07] border border-white/25 backdrop-blur-md shadow-[0_0_24px_rgba(226,232,240,0.35)]"
      />
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 -translate-x-1 -translate-y-1"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 26 26"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_0_10px_rgba(255,255,255,0.65)]"
        >
          <defs>
            <linearGradient
              id="glossyCursorFill"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
              <stop offset="45%" stopColor="rgba(148,163,184,0.35)" />
              <stop offset="100%" stopColor="rgba(15,23,42,0.85)" />
            </linearGradient>
          </defs>
          <path
            d="M4 3L21 11.5L13.2 14.2L9.8 21.5L4 3Z"
            fill="url(#glossyCursorFill)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [introFinished, setIntroFinished] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeWorldStage, setActiveWorldStage] =
    useState<WorldStage>("none");
  const [isConverging, setIsConverging] = useState(false);

  const targetScrollRef = useRef(0);
  const showcaseRef = useRef<HTMLElement | null>(null);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const triggerFirstScrollStep = useCallback(() => {
    setHasScrolled(true);
    targetScrollRef.current = Math.max(targetScrollRef.current, 60);
  }, []);

  const handleExploreUniverse = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isConverging) return;

    setIsConverging(true);
    // Notify EarthModel in 3D space to converge the 9 stones into the bigger Golden Stone
    window.dispatchEvent(new CustomEvent("srustiq-converge"));

    // Wait 2.15s so the user sees:
    // 1) All 9 colored stones combine in front of Earth (0.0s - 0.85s)
    // 2) The bigger Golden Glowy Stone form & spin (0.55s - 1.35s)
    // 3) The blinding golden flash cover the entire screen (1.25s - 2.15s)
    setTimeout(() => {
      router.push("/universe");
    }, 2150);
  };

  useEffect(() => {
    document.documentElement.classList.add("md:cursor-none");

    targetScrollRef.current = window.scrollY;
    let currentScroll = window.scrollY;
    let rafId: number;

    const evaluateActiveWorldStage = () => {
      const vh = window.innerHeight;
      if (showcaseRef.current) {
        const rect = showcaseRef.current.getBoundingClientRect();
        if (rect.top <= vh * 0.15 && rect.bottom >= vh * 0.25) {
          setActiveWorldStage("showcase");
          return;
        }
      }
      setActiveWorldStage("none");
    };

    const handleWheel = (e: WheelEvent) => {
      if (!introFinished || isConverging) {
        e.preventDefault();
        return;
      }
      e.preventDefault();

      if (e.deltaY > 2) {
        setHasScrolled(true);
      } else if (e.deltaY < -2 && window.scrollY <= 5) {
        setHasScrolled(false);
      }

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      targetScrollRef.current = Math.max(
        0,
        Math.min(maxScroll, targetScrollRef.current + e.deltaY * 0.28)
      );
    };

    const handleNativeScroll = () => {
      if (window.scrollY > 8) {
        setHasScrolled(true);
      } else if (window.scrollY <= 2) {
        setHasScrolled(false);
      }
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
      evaluateActiveWorldStage();
    };

    const smoothStep = () => {
      if (Math.abs(targetScrollRef.current - currentScroll) > 0.4) {
        currentScroll += (targetScrollRef.current - currentScroll) * 0.065;
        window.scrollTo(0, currentScroll);
      } else {
        targetScrollRef.current = window.scrollY;
        currentScroll = window.scrollY;
      }
      rafId = requestAnimationFrame(smoothStep);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    rafId = requestAnimationFrame(smoothStep);

    return () => {
      document.documentElement.classList.remove("md:cursor-none");
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handleNativeScroll);
      cancelAnimationFrame(rafId);
    };
  }, [introFinished, isConverging]);

  return (
    <div className="relative min-h-[320vh] text-white selection:bg-white/20 md:cursor-none overflow-hidden">
      <GlossyCursor />

      <style jsx global>{`
        header:not(.srustiq-glass-nav) {
          display: none !important;
        }
      `}</style>

      <CinematicIntro
        onComplete={handleIntroComplete}
        scrollProgress={scrollProgress}
        hasScrolled={hasScrolled}
        activeWorldStage={activeWorldStage}
        onScrollPromptClick={triggerFirstScrollStep}
      />

      {/* DELAYED BLINDING GOLDEN FLASH THAT EXPANDS FROM THE NEW GOLDEN STONE TO COVER THE SCREEN */}
      <AnimatePresence>
        {isConverging && (
          <motion.div
            initial={{ opacity: 0, scale: 0.05 }}
            animate={{ opacity: [0, 0, 0.95, 1], scale: [0.05, 0.25, 2.5, 60] }}
            exit={{ opacity: 1 }}
            transition={{
              duration: 2.1,
              times: [0, 0.55, 0.78, 1],
              ease: "easeInOut",
            }}
            className="fixed inset-0 z-[99999] flex items-center justify-center pointer-events-none"
          >
            <div className="w-[360px] h-[360px] rounded-full bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500 blur-[28px] shadow-[0_0_180px_rgba(253,224,71,1)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-amber-400 via-yellow-100 to-white opacity-95 blur-[50px]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Glassy Pill Navigation Bar — ONLY displays AFTER scrolling down */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{
          opacity: hasScrolled && !isConverging ? 1 : 0,
          y: hasScrolled && !isConverging ? 0 : -20,
        }}
        transition={{ duration: 0.75, ease: "easeOut" }}
        style={{ pointerEvents: hasScrolled && !isConverging ? "auto" : "none" }}
        className="srustiq-glass-nav fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 sm:px-12 py-6"
      >
        <Link
          href="/"
          className="font-display text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent"
        >
          SrustIQ
        </Link>

        <nav className="hidden md:flex items-center p-1.5 rounded-full bg-white/[0.03] border border-white/15 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)]">
          <Link
            href="/"
            className="px-6 py-2 rounded-full text-xs font-mono tracking-[0.2em] uppercase text-white bg-white/[0.09] border border-white/25 shadow-[0_4px_18px_rgba(255,255,255,0.18)] transition-all"
          >
            HOME
          </Link>
          <span className="text-white/15 text-xs px-1">|</span>
          <Link
            href="/universe"
            className="px-6 py-2 rounded-full text-xs font-mono tracking-[0.2em] uppercase text-slate-300 hover:text-white transition-colors"
          >
            UNIVERSE
          </Link>
          <span className="text-white/15 text-xs px-1">|</span>
          <Link
            href="/vision"
            className="px-6 py-2 rounded-full text-xs font-mono tracking-[0.2em] uppercase text-slate-300 hover:text-white transition-colors"
          >
            VISION
          </Link>
          <span className="text-white/15 text-xs px-1">|</span>
          <Link
            href="/about"
            className="px-6 py-2 rounded-full text-xs font-mono tracking-[0.2em] uppercase text-slate-300 hover:text-white transition-colors"
          >
            ABOUT
          </Link>
        </nav>

        <Link
          href="/contact"
          aria-label="Contact & Menu"
          className="flex flex-col gap-1.5 p-2 opacity-80 hover:opacity-100 transition-opacity"
        >
          <span className="w-6 h-[1.5px] bg-slate-200" />
          <span className="w-6 h-[1.5px] bg-slate-200" />
        </Link>
      </motion.header>

      <main className="relative z-30 pointer-events-none">
        {/* SECTION 1: First Viewport Hero Controls */}
        <section className="h-screen w-full flex flex-col justify-end items-center pb-8 sm:pb-10 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: hasScrolled ? 1 : 0,
              y: hasScrolled ? 0 : 20,
            }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            style={{ pointerEvents: hasScrolled ? "auto" : "none" }}
            className="flex flex-col items-center gap-6 w-full max-w-4xl"
          >
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[10px] sm:text-xs font-mono tracking-[0.28em] text-slate-300/90 uppercase">
              <span className="hidden sm:inline-block w-12 h-[1px] bg-gradient-to-r from-transparent to-white/30" />
              <span>IDEAS</span>
              <span className="text-slate-500">&rarr;</span>
              <span>PRODUCTS</span>
              <span className="text-slate-500">&rarr;</span>
              <span>EXPERIENCES</span>
              <span className="text-slate-500">&rarr;</span>
              <span>CONNECTIONS</span>
              <span className="hidden sm:inline-block w-12 h-[1px] bg-gradient-to-l from-transparent to-white/30" />
            </div>

            <Link
              href="/universe"
              className="group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/25 hover:border-white/50 backdrop-blur-2xl text-xs font-mono tracking-[0.26em] uppercase text-slate-100 shadow-[0_0_30px_rgba(255,255,255,0.08),inset_0_1px_1px_rgba(255,255,255,0.25)] transition-all duration-300"
            >
              <span>EXPLORE THE UNIVERSE</span>
              <span className="text-slate-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                &#8599;
              </span>
            </Link>
          </motion.div>
        </section>

        {/* SECTION 2: Upward Scrolling Glassy Cards + Action Buttons */}
        <section className="w-full flex flex-col items-center justify-center px-6 pt-24 pb-12 pointer-events-auto">
          <div className="max-w-5xl mx-auto w-full space-y-14">
            <div className="text-center space-y-4">
              <span className="inline-block px-4 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-[0.28em] text-slate-300 bg-white/[0.04] border border-white/15 backdrop-blur-xl">
                The Living Ecosystem
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Engineered for Human &amp; Machine Synergy
              </h2>
              <p className="max-w-2xl mx-auto text-slate-400 text-sm sm:text-base leading-relaxed">
                Hover directly over the 3D Earth in the background at any time to gently accelerate its orbital rotation as you glide through our product universe.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  tag: "01 / COGNITION",
                  title: "Intelligent Creation",
                  desc: "AI-native platforms crafted with precision architecture to amplify learning, research, and enterprise decision-making.",
                },
                {
                  tag: "02 / ECOSYSTEM",
                  title: "Interconnected Products",
                  desc: "Every creation inside the SrustIQ universe shares a unified design language and liquid-smooth intelligence layer.",
                },
                {
                  tag: "03 / HORIZON",
                  title: "Built From India for the World",
                  desc: "Grounded in deep engineering rigor and next-generation spatial web experiences.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-8 rounded-3xl bg-white/[0.025] hover:bg-white/[0.05] border border-white/12 hover:border-white/30 backdrop-blur-2xl shadow-[0_16px_48px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.18)] transition-all duration-500 space-y-4"
                >
                  <p className="text-[11px] font-mono tracking-[0.24em] text-slate-400">
                    {item.tag}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-300/80 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
              <Link
                href="/universe"
                className="px-8 py-4 rounded-full text-xs font-mono uppercase tracking-[0.24em] bg-gradient-to-b from-white to-slate-200 text-black font-semibold shadow-[0_0_35px_rgba(255,255,255,0.3)] hover:scale-[1.03] transition-all"
              >
                ENTER PRODUCT UNIVERSE &rarr;
              </Link>
              <Link
                href="/vision"
                className="px-8 py-4 rounded-full text-xs font-mono uppercase tracking-[0.24em] bg-white/[0.04] hover:bg-white/[0.09] border border-white/20 text-white backdrop-blur-xl transition-all"
              >
                READ OUR VISION
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 3: 9-STONES ORBITAL SHOWCASE + ORIGINAL BUTTON COLOR + 9-STONE FUSION */}
        <section
          ref={showcaseRef}
          className="h-[130vh] w-full relative pointer-events-none"
        >
          <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-end pb-14 sm:pb-16 px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              animate={{ opacity: isConverging ? 0 : 1 }}
              viewport={{ once: false, amount: 0.4 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col items-center gap-4 pointer-events-auto"
            >
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.34em] text-slate-300/90 text-center">
                Nine Worlds Orbiting in Harmony
              </span>

              <a
                href="/universe"
                onClick={handleExploreUniverse}
                className="group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/25 hover:border-white/50 backdrop-blur-2xl text-xs font-mono tracking-[0.26em] uppercase text-slate-100 shadow-[0_0_30px_rgba(255,255,255,0.08),inset_0_1px_1px_rgba(255,255,255,0.25)] transition-all duration-300 cursor-pointer"
              >
                <span>EXPLORE THE WORLD OF SRUSTIQ</span>
                <span className="text-slate-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                  &#8599;
                </span>
              </a>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}
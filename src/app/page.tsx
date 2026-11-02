"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CinematicIntro } from "@/components/universe-experience/cinematic-intro";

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
      if (!e.relatedTarget && !(e as any).toElement) {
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
  const [introFinished, setIntroFinished] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const targetScrollRef = useRef(0);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const triggerFirstScrollStep = useCallback(() => {
    setHasScrolled(true);
    targetScrollRef.current = Math.max(targetScrollRef.current, 60);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("md:cursor-none");

    targetScrollRef.current = window.scrollY;
    let currentScroll = window.scrollY;
    let rafId: number;

    const handleWheel = (e: WheelEvent) => {
      if (!introFinished) {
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
      setScrollProgress(
        Math.min(1, window.scrollY / (window.innerHeight * 0.85))
      );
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
  }, [introFinished]);

  return (
    <div className="relative min-h-[260vh] text-white selection:bg-white/20 md:cursor-none">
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
        onScrollPromptClick={triggerFirstScrollStep}
      />

      {/* Top Glassy Pill Navigation Bar — ONLY displays AFTER scrolling down */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{
          opacity: hasScrolled ? 1 : 0,
          y: hasScrolled ? 0 : -20,
        }}
        transition={{ duration: 0.75, ease: "easeOut" }}
        style={{ pointerEvents: hasScrolled ? "auto" : "none" }}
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
        {/* First Viewport: Bottom Hero Links appear when user scrolls down */}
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

        {/* Upward Scrolling Glassy Cards Section */}
        <section className="min-h-screen w-full flex flex-col items-center justify-center px-6 py-28 pointer-events-auto">
          <div className="max-w-5xl mx-auto w-full space-y-16">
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
                className="px-8 py-4 rounded-full text-xs font-mono uppercase tracking-[0.24em] bg-gradient-to-b from-white to-slate-300 text-black font-semibold shadow-[0_0_35px_rgba(255,255,255,0.25)] hover:scale-[1.02] transition-all"
              >
                Enter Product Universe &rarr;
              </Link>
              <Link
                href="/vision"
                className="px-8 py-4 rounded-full text-xs font-mono uppercase tracking-[0.24em] bg-white/[0.04] hover:bg-white/[0.09] border border-white/20 text-white backdrop-blur-xl transition-all"
              >
                Read Our Vision
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
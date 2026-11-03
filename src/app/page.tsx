"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CinematicIntro } from "@/components/universe-experience/cinematic-intro";

interface SrustiqServiceWorld {
  id: string;
  name: string;
  category: string;
  description: string;
  whoItServes: string;
  status:
    | "LIVE"
    | "LIVE / GROWING"
    | "IN DEVELOPMENT"
    | "EARLY STAGE"
    | "EARLY STAGE / CONCEPT"
    | "CONCEPT"
    | "PLANNING / CONCEPT";
  colorThemeLabel: string;
  primaryColor: string;
  secondaryColor: string;
  buttonText: string;
  href: string;
  isExternal?: boolean;
  textSide: "right" | "left"; // Service 1: Right, Service 2: Left, alternating
}

const SRUSTIQ_SERVICES: SrustiqServiceWorld[] = [
  {
    id: "01",
    name: "pArI",
    category: "AI Learning",
    description:
      "An AI-powered personal learning assistant designed to make studying smarter, more interactive, and more productive.",
    whoItServes: "Students, learners, and educators.",
    status: "LIVE",
    colorThemeLabel: "Electric cyan / blue",
    primaryColor: "#00f2fe",
    secondaryColor: "#2563eb",
    buttonText: "Explore pArI →",
    href: "https://pari-inuo.onrender.com/",
    isExternal: true,
    textSide: "right",
  },
  {
    id: "02",
    name: "NAYANK",
    category: "Investigation Intelligence",
    description:
      "An AI-supported investigation intelligence platform for evidence management, investigation workflows, and intelligent information processing.",
    whoItServes: "Investigators, institutions, and professional teams.",
    status: "LIVE",
    colorThemeLabel: "Crimson red / deep blue",
    primaryColor: "#ef4444",
    secondaryColor: "#1e3a8a",
    buttonText: "Explore NAYANK →",
    href: "https://nayank.vercel.app/",
    isExternal: true,
    textSide: "left",
  },
  {
    id: "03",
    name: "SAKHII",
    category: "Commerce",
    description:
      "A student-led shopping platform offering stationery, gifting, and personalized products.",
    whoItServes: "Students, young shoppers, and local customers.",
    status: "LIVE / GROWING",
    colorThemeLabel: "Coral pink / warm orange",
    primaryColor: "#fb7185",
    secondaryColor: "#f97316",
    buttonText: "Explore SAKHII →",
    href: "/universe/sakhii",
    textSide: "right",
  },
  {
    id: "04",
    name: "Srustiki Moolam",
    category: "Empowerment",
    description:
      "A women-focused platform for training, skill development, and creating meaningful opportunities.",
    whoItServes: "Women, learners, and community organizations.",
    status: "EARLY STAGE / CONCEPT",
    colorThemeLabel: "Emerald green / gold",
    primaryColor: "#10b981",
    secondaryColor: "#eab308",
    buttonText: "Explore Srustiki Moolam →",
    href: "/universe/srustiki-moolam",
    textSide: "left",
  },
  {
    id: "05",
    name: "pArI Shuddhi",
    category: "Local Services",
    description:
      "A local milk-delivery service connecting households with reliable dairy delivery partners.",
    whoItServes: "Households and local dairy partners.",
    status: "EARLY STAGE",
    colorThemeLabel: "Pearl white / fresh blue",
    primaryColor: "#f8fafc",
    secondaryColor: "#38bdf8",
    buttonText: "Explore pArI Shuddhi →",
    href: "/universe/pari-shuddhi",
    textSide: "right",
  },
  {
    id: "06",
    name: "Sanchari",
    category: "Travel & Discovery",
    description:
      "A travel guide for discovering destinations, local food, experiences, and entertainment.",
    whoItServes: "Travelers, local explorers, and tourism businesses.",
    status: "CONCEPT",
    colorThemeLabel: "Sunset orange / turquoise",
    primaryColor: "#f97316",
    secondaryColor: "#14b8a6",
    buttonText: "Explore Sanchari →",
    href: "/universe/sanchari",
    textSide: "left",
  },
  {
    id: "07",
    name: "pArI CRM & POS",
    category: "Business Operations",
    description:
      "A business management platform for billing, inventory, customer management, and analytics.",
    whoItServes: "Retailers, store owners, and business teams.",
    status: "IN DEVELOPMENT",
    colorThemeLabel: "Violet / electric blue",
    primaryColor: "#8b5cf6",
    secondaryColor: "#3b82f6",
    buttonText: "Explore pArI CRM & POS →",
    href: "/universe/pari-crm-pos",
    textSide: "right",
  },
  {
    id: "08",
    name: "Real Estate Intelligence",
    category: "Property & Maps",
    description:
      "A map-integrated platform for discovering, exploring, and understanding properties.",
    whoItServes: "Property seekers, agents, and developers.",
    status: "PLANNING / CONCEPT",
    colorThemeLabel: "Earth green / gold",
    primaryColor: "#22c55e",
    secondaryColor: "#ca8a04",
    buttonText: "Explore Real Estate →",
    href: "/universe/real-estate-intelligence",
    textSide: "left",
  },
  {
    id: "09",
    name: "VisionAI",
    category: "AI Security",
    description:
      "An AI-powered CCTV management platform using computer vision and intelligent monitoring.",
    whoItServes: "Businesses, institutions, and security teams.",
    status: "PLANNING / CONCEPT",
    colorThemeLabel: "Neon green / dark graphite",
    primaryColor: "#39ff14",
    secondaryColor: "#475569",
    buttonText: "Explore VisionAI →",
    href: "/universe/visionai",
    textSide: "right",
  },
];

function getStatusBadgeStyle(status: SrustiqServiceWorld["status"]) {
  switch (status) {
    case "LIVE":
      return {
        dot: "bg-emerald-400 shadow-[0_0_12px_#34d399]",
        pill: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
      };
    case "LIVE / GROWING":
      return {
        dot: "bg-teal-400 shadow-[0_0_12px_#2dd4bf]",
        pill: "border-teal-400/40 bg-teal-500/15 text-teal-200",
      };
    case "IN DEVELOPMENT":
      return {
        dot: "bg-sky-400 shadow-[0_0_12px_#38bdf8]",
        pill: "border-sky-400/40 bg-sky-500/15 text-sky-200",
      };
    case "EARLY STAGE":
    case "EARLY STAGE / CONCEPT":
      return {
        dot: "bg-amber-400 shadow-[0_0_12px_#fbbf24]",
        pill: "border-amber-400/40 bg-amber-500/15 text-amber-200",
      };
    default:
      return {
        dot: "bg-purple-400 shadow-[0_0_12px_#c084fc]",
        pill: "border-purple-400/40 bg-purple-500/15 text-purple-200",
      };
  }
}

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
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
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
    <div className="relative min-h-[1200vh] text-white selection:bg-white/20 md:cursor-none">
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
        {/* SECTION 1: First Viewport Hero Controls (Preserved) */}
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

            {/* Two Action Buttons — Scrolls upward naturally with the page content */}
            <div className="flex flex-wrap items-center justify-center gap-4 pointer-events-auto">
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
          </motion.div>
        </section>

        {/* SECTION 2: Upward Scrolling Glassy Cards (Preserved) */}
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
          </div>
        </section>

        {/* SECTION 3: PROLONGED 9-STONES ORBITAL SHOWCASE (180vh scroll hold) */}
        <section className="h-[180vh] w-full relative pointer-events-none">
          <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-end pb-12 px-6">
            <motion.div
              animate={{ y: [0, 6, 0], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="flex flex-col items-center gap-2 pointer-events-auto"
            >
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.34em] text-slate-300/90 text-center">
                Nine Orbiting Worlds &bull; Scroll to Enter Each Creation
              </span>
              <span className="text-slate-400 text-xs">&darr;</span>
            </motion.div>
          </div>
        </section>

        {/* SECTION 4: 9 ALTERNATING SERVICE STORYTELLING WORLDS (Earth Opposite Side to Text) */}
        <div className="w-full pb-32">
          {SRUSTIQ_SERVICES.map((service) => {
            const isTextRight = service.textSide === "right";
            const badgeStyle = getStatusBadgeStyle(service.status);

            return (
              <section
                key={service.id}
                className="min-h-[95vh] w-full flex items-center px-6 sm:px-12 lg:px-24 pointer-events-none"
              >
                <div
                  className={`max-w-7xl mx-auto w-full flex ${
                    isTextRight ? "justify-end" : "justify-start"
                  }`}
                >
                  <motion.div
                    initial={{
                      opacity: 0,
                      x: isTextRight ? 80 : -80,
                      y: 30,
                      filter: "blur(12px)",
                    }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    viewport={{ once: false, amount: 0.45 }}
                    transition={{
                      duration: 0.9,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="relative w-full lg:w-[46%] py-10 sm:py-12 px-6 sm:px-10 rounded-[2.25rem] bg-gradient-to-b from-white/[0.04] to-black/40 border border-white/10 backdrop-blur-xl pointer-events-auto overflow-hidden"
                    style={{
                      boxShadow: `0 30px 90px -20px rgba(0,0,0,0.85), 0 0 60px -15px ${service.primaryColor}28, inset 0 1px 1px rgba(255,255,255,0.18)`,
                    }}
                  >
                    {/* Glowing Side Pillar Facing the Earth */}
                    <div
                      className={`absolute top-10 bottom-10 w-[3px] rounded-full ${
                        isTextRight ? "left-0" : "right-0"
                      }`}
                      style={{
                        background: `linear-gradient(180deg, transparent, ${service.primaryColor}, ${service.secondaryColor}, transparent)`,
                        boxShadow: `0 0 20px ${service.primaryColor}`,
                      }}
                    />

                    {/* Ambient Dual-Tone Glow */}
                    <div
                      className="absolute -top-28 -right-28 w-72 h-72 rounded-full blur-[95px] pointer-events-none opacity-35"
                      style={{
                        background: `radial-gradient(circle, ${service.primaryColor}, ${service.secondaryColor})`,
                      }}
                    />

                    {/* Header Row: Number, Category & Status Badge */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
                      <div className="flex items-center gap-3.5">
                        <span
                          className="font-mono text-xs sm:text-sm font-bold tracking-[0.25em] px-3 py-1 rounded-full border"
                          style={{
                            color: service.primaryColor,
                            borderColor: `${service.primaryColor}50`,
                            backgroundColor: `${service.primaryColor}14`,
                          }}
                        >
                          {service.id} / 09
                        </span>
                        <span className="text-xs font-mono uppercase tracking-[0.28em] text-slate-300">
                          {service.category}
                        </span>
                      </div>

                      <div
                        className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[10px] font-mono uppercase tracking-[0.22em] ${badgeStyle.pill}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${badgeStyle.dot}`}
                        />
                        <span>{service.status}</span>
                      </div>
                    </div>

                    {/* Service Title & Description */}
                    <div className="relative z-10 mt-7 space-y-4">
                      <h2
                        className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent"
                        style={{
                          backgroundImage: `linear-gradient(135deg, #ffffff 25%, ${service.primaryColor} 100%)`,
                        }}
                      >
                        {service.name}
                      </h2>

                      <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed font-normal">
                        {service.description}
                      </p>
                    </div>

                    {/* Who It Serves & Atmosphere */}
                    <div className="relative z-10 mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.26em] text-slate-400">
                          WHO IT SERVES
                        </span>
                        <p className="mt-1.5 text-xs sm:text-sm text-slate-200 font-medium">
                          {service.whoItServes}
                        </p>
                      </div>

                      <div>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.26em] text-slate-400">
                          WORLD ATMOSPHERE
                        </span>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/40"
                            style={{
                              background: `linear-gradient(135deg, ${service.primaryColor}, ${service.secondaryColor})`,
                              boxShadow: `0 0 10px ${service.primaryColor}`,
                            }}
                          />
                          <span className="text-xs font-mono text-slate-300">
                            {service.colorThemeLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Explore Button */}
                    <div className="relative z-10 mt-9 flex flex-wrap items-center justify-between gap-4">
                      {service.isExternal ? (
                        <a
                          href={service.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            background: `linear-gradient(135deg, ${service.primaryColor}35 0%, ${service.secondaryColor}30 100%)`,
                            borderColor: `${service.primaryColor}80`,
                            boxShadow: `0 0 30px -5px ${service.primaryColor}45`,
                          }}
                          className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full border text-xs font-mono uppercase tracking-[0.24em] text-white hover:scale-[1.03] transition-all duration-300"
                        >
                          <span>{service.buttonText}</span>
                        </a>
                      ) : (
                        <Link
                          href={service.href}
                          style={{
                            background: `linear-gradient(135deg, ${service.primaryColor}35 0%, ${service.secondaryColor}30 100%)`,
                            borderColor: `${service.primaryColor}80`,
                            boxShadow: `0 0 30px -5px ${service.primaryColor}45`,
                          }}
                          className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full border text-xs font-mono uppercase tracking-[0.24em] text-white hover:scale-[1.03] transition-all duration-300"
                        >
                          <span>{service.buttonText}</span>
                        </Link>
                      )}

                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-slate-400/80">
                        {isTextRight
                          ? "← Earth anchored on Left"
                          : "Earth anchored on Right →"}
                      </span>
                    </div>
                  </motion.div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import { Section } from "@/components/layout/section";
import { CinematicIntro } from "@/components/universe-experience/cinematic-intro";

export default function HomePage() {
  const [introFinished, setIntroFinished] = useState(false);

  return (
    <div className="relative cosmic-grid overflow-hidden">
      {/* Cinematic 3D Earth Intro */}
      {!introFinished && (
        <CinematicIntro onComplete={() => setIntroFinished(true)} />
      )}

      {/* Cosmic glow background elements */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-srustiq-violet/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-3/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-aurora-blue/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Hero Section */}
      <Section className="min-h-[calc(100vh-5rem)] flex items-center justify-center text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-srustiq-violet/30 bg-srustiq-violet/10 text-srustiq-violet text-xs font-semibold tracking-wide uppercase">
            <span>Introducing SrustIQ</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-primary">
            One Universe. <br />
            <span className="text-gradient-srustiq">Infinite Intelligence.</span>
          </h1>

          <p className="max-w-2xl mx-auto text-secondary text-base sm:text-lg md:text-xl leading-relaxed">
            SrustIQ is a growing ecosystem of intelligent creations — built to support learning, business, communities, and everyday life.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="#universe"
              className="w-full sm:w-auto px-8 py-4 rounded-full font-medium bg-srustiq-violet text-void hover:bg-srustiq-violet/90 transition-all shadow-[0_0_30px_rgba(139,124,255,0.4)]"
            >
              Explore the Universe
            </Link>
            <Link
              href="#about"
              className="w-full sm:w-auto px-8 py-4 rounded-full font-medium border border-white/10 bg-white/5 hover:bg-white/10 text-primary transition-all"
            >
              Meet Our Creations
            </Link>
          </div>
        </div>
      </Section>

      {/* Anchors */}
      <div id="universe" className="py-12" />
      <div id="about" className="py-12" />
      <div id="vision" className="py-12" />
      <div id="contact" className="py-12" />
    </div>
  );
}
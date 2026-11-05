"use client";

import { useState, useEffect, useRef } from "react";

interface AudioControllerProps {
  activeChapterIndex: number;
  isBookOpening: boolean;
}

export function AudioController({
  activeChapterIndex,
  isBookOpening,
}: AudioControllerProps) {
  const [muted, setMuted] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const toggleAudio = () => {
    if (muted) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current && AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(110, ctx.currentTime);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(240, ctx.currentTime);

        gain.gain.setValueAtTime(0.04, ctx.currentTime);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        audioCtxRef.current = ctx;
        oscRef.current = osc;
        gainRef.current = gain;
      } else if (audioCtxRef.current && gainRef.current) {
        audioCtxRef.current.resume();
        gainRef.current.gain.setTargetAtTime(
          0.04,
          audioCtxRef.current.currentTime,
          0.3
        );
      }
      setMuted(false);
    } else {
      if (audioCtxRef.current && gainRef.current) {
        gainRef.current.gain.setTargetAtTime(
          0.0001,
          audioCtxRef.current.currentTime,
          0.2
        );
      }
      setMuted(true);
    }
  };

  // Shift subtle harmonic drone frequency as the visitor enters different worlds
  useEffect(() => {
    if (muted || !audioCtxRef.current || !oscRef.current) return;
    const frequencies = [
      110, 123.47, 130.81, 146.83, 164.81, 174.61, 196.0, 220.0, 246.94,
    ];
    const freq =
      frequencies[Math.abs(activeChapterIndex) % frequencies.length] || 110;
    oscRef.current.frequency.setTargetAtTime(
      isBookOpening ? 138.59 : freq,
      audioCtxRef.current.currentTime,
      0.5
    );
  }, [activeChapterIndex, isBookOpening, muted]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <button
      onClick={toggleAudio}
      aria-label={muted ? "Unmute cinematic soundscape" : "Mute soundscape"}
      className="pointer-events-auto flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 backdrop-blur-xl text-[10px] font-mono uppercase tracking-[0.24em] text-slate-200 transition-all cursor-pointer"
    >
      <span
        className={`w-2 h-2 rounded-full transition-colors ${
          muted
            ? "bg-slate-500"
            : "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse"
        }`}
      />
      <span>{muted ? "Sound Off" : "Sound On"}</span>
    </button>
  );
}
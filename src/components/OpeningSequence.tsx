"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const terminalMessages = [
  { text: "Loading 1,300 photographs...", delay: 800 },
  { text: "Categorizing: 'Events', 'Shoots', 'Behind the scenes'.", delay: 1200 },
  { text: "Categorizing: 'Moments where you completely stole my attention'.", delay: 1500 },
  { text: "WARNING: That last folder is getting way too large.", delay: 2000, color: "text-amber-400" },
  { text: "Scanning for bad photos to delete...", delay: 1000 },
  { text: "Error: 0 results found. (Seriously, how is your hair perfect in every single one?)", delay: 2500, color: "text-red-400" },
  { text: "Forcing the system to pick the absolute favourites.", delay: 1200 },
];

export default function OpeningSequence({ onStart, onComplete }: { onStart?: () => void; onComplete: () => void }) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [terminalIndex, setTerminalIndex] = useState(-1);
  const [showTerminal, setShowTerminal] = useState(false);

  const handleStart = () => {
    // This click grants browser permission to play audio immediately
    if (typeof window !== "undefined") {
      const audio = (window as any).__bgAudio || new Audio("/music.mp3");
      audio.loop = true;
      audio.volume = 0.55;
      audio.muted = false;
      (window as any).__bgAudio = audio;
      // Pre-warm / play audio immediately
      audio.play().catch(() => {});
    }
    onStart?.();
    window.dispatchEvent(new CustomEvent("set-custom-cursor", { detail: { text: null } }));
    setStarted(true);
  };

  useEffect(() => {
    if (!started) return;

    const sequence = [
      { step: 1, delay: 1500 }, // 10.12
      { step: 2, delay: 2000 }, // A birthday project.
      { step: 3, delay: 2500 }, // There was one small problem.
      { step: 4, delay: 2500 }, // I had 1,300 photographs.
      { step: 5, delay: 2500 }, // This was excessive.
      { step: 6, delay: 1500 }, // Start terminal
    ];

    let totalDelay = 0;
    const timeouts = sequence.map((item) => {
      totalDelay += item.delay;
      return setTimeout(() => setStep(item.step), totalDelay);
    });

    return () => timeouts.forEach(clearTimeout);
  }, [started]);

  useEffect(() => {
    if (step === 6) {
      setShowTerminal(true);
      
      // Start processing terminal lines
      let totalTerminalDelay = 500; // Initial pause before first line
      const timeouts: NodeJS.Timeout[] = [];

      terminalMessages.forEach((msg, idx) => {
        totalTerminalDelay += msg.delay;
        const t = setTimeout(() => {
          setTerminalIndex(idx);
        }, totalTerminalDelay);
        timeouts.push(t);
      });

      // Transition to final state
      const finalT = setTimeout(() => {
        setShowTerminal(false);
        setStep(7); // 50 MOMENTS REMAINED
      }, totalTerminalDelay + 2000);
      timeouts.push(finalT);

      return () => timeouts.forEach(clearTimeout);
    }
  }, [step]);

  useEffect(() => {
    if (step === 7) {
      const timeout = setTimeout(() => {
        onComplete();
      }, 4000);
      return () => clearTimeout(timeout);
    }
  }, [step, onComplete]);

  return (
    <div 
      className="fixed inset-0 bg-neutral-950 text-white flex flex-col items-center justify-center overflow-hidden cursor-none"
      onClick={!started ? handleStart : undefined}
      data-cursor={!started ? "enter" : undefined}
    >
      <AnimatePresence mode="wait">
        {!started && (
          <motion.div
            key="start-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <p className="text-4xl sm:text-6xl tracking-widest font-light text-neutral-200 font-mono">
              10.12
            </p>
            <button
              onClick={handleStart}
              className="mt-4 px-5 sm:px-8 py-3 max-w-[90vw] rounded-full border border-white/20 text-[11px] sm:text-xs font-mono tracking-[0.15em] sm:tracking-[0.25em] uppercase text-neutral-300 hover:text-white hover:border-amber-400/50 hover:scale-105 transition-all duration-300 bg-white/5 backdrop-blur-sm cursor-none shadow-lg hover:shadow-[0_0_30px_rgba(218,165,32,0.2)]"
              data-cursor="step inside"
            >
              [ Enter The Heart That Built This ]
            </button>
          </motion.div>
        )}

        {started && step === 0 && (
          <motion.div
            key="s0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-4xl sm:text-6xl tracking-widest font-light text-neutral-200"
          >
            10.12
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="s1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-neutral-400 tracking-wider text-lg"
          >
            A birthday project.
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="s2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xl text-neutral-300"
          >
            There was one small problem.
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="s3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xl text-neutral-300"
          >
            I had 1,300 photographs.
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="s4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xl text-neutral-300"
          >
            This was excessive.
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTerminal && (
          <motion.div
            key="terminal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="absolute max-w-2xl w-[90%] bg-[#0a0a0a]/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.5)] overflow-hidden font-mono text-sm sm:text-base"
          >
            {/* Terminal Header */}
            <div className="flex items-center px-4 py-3 bg-white/5 border-b border-white/5">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
              </div>
              <div className="mx-auto text-xs text-neutral-500 font-sans tracking-wide">
                archive_processor — zsh
              </div>
            </div>

            {/* Terminal Body */}
            <div 
              className="p-6 flex flex-col space-y-2 min-h-[300px] text-[#A1A1AA] text-[13px] leading-relaxed"
              style={{ fontFamily: "Menlo, Monaco, 'Lucida Console', 'Liberation Mono', 'DejaVu Sans Mono', 'Bitstream Vera Sans Mono', 'Courier New', monospace" }}
            >
              <div className="flex gap-3 opacity-50 mb-4">
                <span className="text-[#3b82f6]">~</span>
                <span>./process_archive --force</span>
              </div>
              
              {terminalMessages.map((msg, i) => (
                i <= terminalIndex && (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex gap-4 ${msg.color || "text-[#D4D4D8]"}`}
                  >
                    <span className="opacity-40">❯</span>
                    <span>{msg.text}</span>
                  </motion.div>
                )
              ))}
              
              {/* Blinking Cursor */}
              <motion.div
                animate={{ opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="w-2 h-4 bg-[#D4D4D8] mt-2"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step === 7 && (
          <motion.div
            key="s7"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center bg-neutral-950"
          >
            <div className="text-3xl sm:text-5xl font-serif tracking-widest text-neutral-100">
              50 MOMENTS REMAINED.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

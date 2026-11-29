"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Image from "next/image";

type Photo = { id: number; url: string };

export default function DarkRoomGame({ photos, onComplete }: { photos?: string[]; onComplete?: () => void }) {
  const [step, setStep] = useState(0);
  const [deck, setDeck] = useState<Photo[]>([]);
  const [leftPhoto, setLeftPhoto] = useState<Photo | null>(null);
  const [rightPhoto, setRightPhoto] = useState<Photo | null>(null);
  const [selections, setSelections] = useState<Photo[]>([]);
  const [selectedRukkuPhoto, setSelectedRukkuPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    if (selectedRukkuPhoto) {
      document.body.style.overflow = "hidden";
      window.dispatchEvent(new CustomEvent("set-custom-cursor", { detail: { text: "close" } }));
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setSelectedRukkuPhoto(null);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
    }
  }, [selectedRukkuPhoto]);

  useEffect(() => {
    const urls = photos && photos.length >= 10
      ? photos
      : Array.from({ length: 10 }, (_, i) => `/photos/opt/${i + 51}.webp`);

    const initialDeck = urls.map((url, i) => ({ id: i, url }));
    setLeftPhoto(initialDeck[0]);
    setRightPhoto(initialDeck[1]);
    setDeck(initialDeck.slice(2));
  }, [photos]);

  const handlePick = (picked: 'left' | 'right') => {
    const chosen = picked === 'left' ? leftPhoto! : rightPhoto!;
    setSelections(prev => [...prev, chosen]);
    
    if (step >= 4) {
      window.dispatchEvent(new CustomEvent("set-custom-cursor", { detail: { text: null } }));
      setStep(5);
      if (onComplete) {
        setTimeout(onComplete, 2000); // Wait for the RUKKU text to render before unlocking
      }
      return;
    }

    if (deck.length >= 2) {
      setLeftPhoto(deck[0]);
      setRightPhoto(deck[1]);
      setDeck(prev => prev.slice(2));
    }
    
    setStep(prev => prev + 1);
  };

  return (
    <div className="relative w-full min-h-screen bg-black flex flex-col items-center justify-center overflow-hidden py-20">
      
      {/* Subtle spotlight effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />

      {step < 5 ? (
        <div className="relative z-10 flex flex-col items-center w-full max-w-5xl">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-serif text-neutral-300 mb-16 text-center"
          >
            Let&apos;s narrow this down.
          </motion.h2>

          <div className="relative w-full h-[600px] flex items-center justify-center">
            
            {/* The keep pile indicator */}
            <div className="absolute top-0 right-10 flex flex-col items-end gap-2 opacity-30">
              <span className="font-mono text-xs tracking-widest text-neutral-500">KEEPERS [{selections.length}/5]</span>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full ${i < selections.length ? 'bg-white' : 'bg-neutral-800'}`} />
                ))}
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {leftPhoto && (
                <motion.div
                  key={`left-${leftPhoto.id}`}
                  data-cursor="pick this"
                  initial={{ opacity: 0, x: -100, rotate: -15, y: 50 }}
                  animate={{ opacity: 1, x: -120, rotate: -5, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 200, y: -200 }} // flies to keeper pile if chosen, drops if not
                  transition={{ type: "spring", stiffness: 200, damping: 25 }}
                  onClick={() => handlePick('left')}
                  className="absolute w-64 h-96 bg-[#111] rounded-sm shadow-2xl hover:z-20 hover:scale-105 hover:rotate-0 transition-all duration-300 border border-white/5"
                  style={{ cursor: "none" }}
                >
                  <Image
                    src={leftPhoto.url}
                    alt="Option A"
                    fill
                    unoptimized
                    className="object-cover object-top pointer-events-none"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {rightPhoto && (
                <motion.div
                  key={`right-${rightPhoto.id}`}
                  data-cursor="pick this"
                  initial={{ opacity: 0, x: 100, rotate: 15, y: 50 }}
                  animate={{ opacity: 1, x: 120, rotate: 5, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 200, y: -200 }} 
                  transition={{ type: "spring", stiffness: 200, damping: 25 }}
                  onClick={() => handlePick('right')}
                  className="absolute w-64 h-96 bg-[#111] rounded-sm shadow-2xl hover:z-20 hover:scale-105 hover:rotate-0 transition-all duration-300 border border-white/5"
                  style={{ cursor: "none" }}
                >
                  <Image
                    src={rightPhoto.url}
                    alt="Option B"
                    fill
                    unoptimized
                    className="object-cover object-top pointer-events-none"
                  />
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      ) : (
        <motion.div 
          key="results"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative z-10 flex flex-col items-center w-full max-w-6xl py-20"
        >
          <div className="flex justify-center items-center font-sans font-black text-[18vw] md:text-[15vw] leading-none tracking-tighter">
            {selections.map((photo, idx) => (
              <motion.span
                key={`rukku-letter-${photo.id}-${idx}`}
                initial={{ opacity: 0, y: 50, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: idx * 0.2, duration: 1, ease: "easeOut" }}
                onClick={() => setSelectedRukkuPhoto(photo)}
                className="inline-block hover:scale-105 transition-transform duration-500 cursor-none"
                data-cursor="view"
                style={{
                  backgroundImage: `url(${photo.url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'top center',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                {["R", "U", "K", "K", "U"][idx]}
              </motion.span>
            ))}
          </div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="mt-8 text-neutral-400 font-serif tracking-[0.2em] uppercase text-center text-sm md:text-base italic"
          >
            Five frames of pure poetry.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2, duration: 0.8 }}
            onClick={() => window.scrollBy({ top: window.innerHeight * 0.85, behavior: "smooth" })}
            className="mt-10 px-6 py-2.5 rounded-full border border-white/15 text-[11px] font-mono tracking-[0.25em] uppercase text-neutral-400 hover:text-white hover:border-white/40 transition-all duration-300 bg-white/5 backdrop-blur-sm cursor-none"
            data-cursor="scroll down"
          >
            [ Continue ↓ ]
          </motion.button>
        </motion.div>
      )}

      <AnimatePresence>
        {selectedRukkuPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-neutral-950/90 backdrop-blur-md"
              onClick={() => setSelectedRukkuPhoto(null)}
              data-cursor="close"
              style={{ cursor: "none" }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative w-full max-w-md max-h-[80vh] aspect-[3/4] bg-[#111] rounded-sm overflow-hidden shadow-2xl z-10 border border-white/10"
              onClick={() => setSelectedRukkuPhoto(null)}
              data-cursor="close"
              style={{ cursor: "none" }}
            >
              <Image
                src={selectedRukkuPhoto.url}
                alt="Chosen Moment"
                fill
                unoptimized
                className="object-cover object-top pointer-events-none"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

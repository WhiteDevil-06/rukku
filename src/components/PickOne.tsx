"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Image from "next/image";

type Photo = { id: number; url: string };

const generatePhotos = (count: number, offset = 0) => 
  Array.from({ length: count }).map((_, i) => ({
    id: i + offset,
    url: `https://picsum.photos/seed/${i + 200 + offset}/400/600`
  }));

export default function PickOne({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [deck, setDeck] = useState<Photo[]>([]);
  const [leftPhoto, setLeftPhoto] = useState<Photo | null>(null);
  const [rightPhoto, setRightPhoto] = useState<Photo | null>(null);
  const [selections, setSelections] = useState<Photo[]>([]);

  useEffect(() => {
    // Initialize the deck
    const initialDeck = generatePhotos(20);
    setLeftPhoto(initialDeck[0]);
    setRightPhoto(initialDeck[1]);
    setDeck(initialDeck.slice(2));
  }, []);

  const handlePick = (picked: 'left' | 'right') => {
    if (step >= 4) {
      // Final pick
      setSelections(prev => [...prev, picked === 'left' ? leftPhoto! : rightPhoto!]);
      setStep(5);
      return;
    }

    // Save selection and deal next card
    setSelections(prev => [...prev, picked === 'left' ? leftPhoto! : rightPhoto!]);
    
    if (picked === 'left') {
      setRightPhoto(deck[0]);
    } else {
      setLeftPhoto(deck[0]);
    }
    
    setDeck(prev => prev.slice(1));
    setStep(prev => prev + 1);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-neutral-950 flex flex-col items-center justify-center p-4 overflow-hidden"
    >
      <button 
        onClick={onClose}
        className="absolute top-8 right-8 text-neutral-500 hover:text-white transition-colors z-50 font-mono text-sm tracking-widest"
      >
        [CLOSE]
      </button>

      <AnimatePresence mode="wait">
        {step < 5 ? (
          <motion.div 
            key="playing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center w-full max-w-4xl"
          >
            <h2 className="text-2xl md:text-4xl font-serif text-neutral-300 mb-12">
              Pick one.
            </h2>

            <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center justify-center w-full">
              <AnimatePresence mode="popLayout">
                {leftPhoto && (
                  <motion.div
                    key={leftPhoto.id}
                    initial={{ opacity: 0, x: -50, rotate: -5 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.8, rotate: -10 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    onClick={() => handlePick('left')}
                    className="relative w-64 h-96 bg-[#111] rounded-sm overflow-hidden cursor-pointer shadow-2xl hover:scale-105 transition-transform duration-300"
                  >
                    <Image src={leftPhoto.url} alt="Option A" fill className="object-cover" unoptimized />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="font-mono text-neutral-600 text-sm">OR</div>

              <AnimatePresence mode="popLayout">
                {rightPhoto && (
                  <motion.div
                    key={rightPhoto.id}
                    initial={{ opacity: 0, x: 50, rotate: 5 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    onClick={() => handlePick('right')}
                    className="relative w-64 h-96 bg-[#111] rounded-sm overflow-hidden cursor-pointer shadow-2xl hover:scale-105 transition-transform duration-300"
                  >
                    <Image src={rightPhoto.url} alt="Option B" fill className="object-cover" unoptimized />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="mt-12 font-mono text-xs text-neutral-600">
              {step + 1} / 5
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center w-full max-w-6xl"
          >
            <h2 className="text-3xl md:text-5xl font-serif text-neutral-200 mb-16">
              Your Five.
            </h2>
            
            <div className="flex flex-wrap justify-center gap-4 md:gap-8">
              {selections.map((photo, idx) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, type: "spring" }}
                  className="relative w-32 h-48 md:w-48 md:h-72 bg-[#111] rounded-sm shadow-xl overflow-hidden"
                >
                  <Image src={photo.url} alt={`Selection ${idx}`} fill className="object-cover" unoptimized />
                </motion.div>
              ))}
            </div>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="mt-16 text-neutral-400 font-sans text-center max-w-md"
            >
              The choices you made say nothing about your personality, but they look great together.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

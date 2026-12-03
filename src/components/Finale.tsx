"use client";

import { motion, AnimatePresence, useInView } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";

const POLAROID_COMBOS = [
  {
    quote: "1,300 photos of you on my screen, and somehow none of them are with me. Can we fix that?",
    btn1: "YES",
    btn2: "I THOUGHT YOU'D NEVER ASK",
    note: "to be developed.. soon ...",
  },
  {
    quote: "I promise I'm even better company in person than I am at making websites. Coffee sometime?",
    btn1: "YES",
    btn2: "ONLY IF YOU'RE BUYING",
    note: "save a seat — 10.12",
  },
  {
    quote: "Every great film needs one last frame. Let me take this one with you—just one day?",
    btn1: "ROLL CAMERA",
    btn2: "DEFINITELY YES",
    note: "the missing frame ...",
  },
  {
    quote: "Okay, I built a whole world just to get your attention. Now that I have it... can I meet you once?",
    btn1: "FINE, YES",
    btn2: "TRYING NOT TO SMILE, YES",
    note: "worth a shot — 10.12",
  },
  {
    quote: "I kept this frame empty on purpose. Be the reason it finally gets filled?",
    btn1: "YES",
    btn2: "LET'S MAKE IT HAPPEN",
    note: "reserved for us ...",
  },
  {
    quote: "65 photos, 1 song, and a whole website later... I still just want one real conversation with you.",
    btn1: "COUNT ME IN",
    btn2: "HOW COULD I SAY NO?",
    note: "our turn soon — 10.12",
  },
  {
    quote: "Warning: saying yes to this might result in me smiling like an idiot for a whole week. Still in?",
    btn1: "WORTH IT, YES",
    btn2: "ALREADY SMILING",
    note: "pending your smile — 10.12",
  },
  {
    quote: "I could've just wished you like everyone else, but honestly? You're worth the extra effort. Meet me once?",
    btn1: "YES",
    btn2: "HOW SWEET, YES",
    note: "a date to remember ...",
  },
  {
    quote: "They say shooters shoot, so here I am—building a whole gallery just to ask you out. Your move.",
    btn1: "CHECKMATE, YES",
    btn2: "SMOOTH, OKAY YES",
    note: "your move — 10.12",
  },
  {
    quote: "All 50 moments were pretty, but I think our first real hello would beat all of them. What do you say?",
    btn1: "LET'S SAY HELLO",
    btn2: "ABSOLUTELY YES",
    note: "chapter one — 10.12",
  },
];

export default function Finale() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.5 });
  
  const [step, setStep] = useState(0);
  const [comboIndex, setComboIndex] = useState(0);

  useEffect(() => {
    setComboIndex(Math.floor(Math.random() * POLAROID_COMBOS.length));
  }, []);

  const polaroid = POLAROID_COMBOS[comboIndex];

  useEffect(() => {
    if (!isInView) return;

    // The sequential whisper timing
    const timers = [
      setTimeout(() => setStep(1), 1000), // Show sentence 1
      setTimeout(() => setStep(2), 4000), // Show sentence 2
      setTimeout(() => setStep(3), 7000), // Show sentence 3
      setTimeout(() => setStep(4), 11000), // Fade to empty polaroid
    ];

    return () => timers.forEach(clearTimeout);
  }, [isInView]);

  const handleYes = () => {
    // 1. Shake the polaroid
    setStep(5);
    
    // 2. Massive Gold/Silver Confetti Bang (Premium look on dark background)
    setTimeout(() => {
      confetti({
        particleCount: 300,
        spread: 160,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#DAA520', '#FFFFFF', '#C0C0C0'] // Gold, dark gold, white, silver
      });
      confetti({
        particleCount: 200,
        spread: 120,
        origin: { y: 0.5 },
        colors: ['#FFD700', '#FFFFFF']
      });
    }, 400);

    // 3. Fade into Starlight theme
    setTimeout(() => {
      setStep(6);
      setTimeout(() => {
        containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    }, 1200);
  };

  return (
    <div 
      ref={containerRef} 
      className={`relative w-full min-h-dvh md:h-dvh md:max-h-dvh overflow-y-auto md:overflow-hidden bg-neutral-950 flex flex-col items-center justify-center z-50 px-4 py-12 md:py-0`}
    >
      
      <AnimatePresence mode="wait">
        
        {/* The Typing Sequence */}
        {step >= 1 && step <= 3 && (
          <motion.div 
            key="whisper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            <div className="font-serif text-2xl md:text-4xl text-neutral-400 italic text-center px-4 max-w-2xl">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.p key="s1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 1 }}>
                    I went through 1,300 photographs.
                  </motion.p>
                )}
                {step === 2 && (
                  <motion.p key="s2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 1 }}>
                    They are all beautiful.
                  </motion.p>
                )}
                {step === 3 && (
                  <motion.p key="s3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 1 }}>
                    But the one I really want...<br/>hasn't been taken yet.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* The Empty Polaroid */}
        {step >= 4 && step <= 5 && (
          <motion.div
            key="polaroid"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={
              step === 5 
                ? { x: [-10, 10, -10, 10, -5, 5, 0], y: [-5, 5, -5, 5, 0], transition: { duration: 0.5 } }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950"
          >
            {/* Soft background glow */}
            <div className="absolute w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative w-[84vw] max-w-[360px] md:max-w-96 aspect-[3/4] bg-neutral-100 p-4 pb-16 shadow-2xl rotate-1 flex flex-col items-center justify-center cursor-none" data-cursor="yes?">
              
              {/* The empty photo area */}
              <div className="w-full flex-grow bg-neutral-900 border border-neutral-800 flex flex-col items-center justify-center p-5 sm:p-6 text-center gap-5 sm:gap-6 shadow-inner">
                
                <p className="font-serif text-neutral-300 text-base md:text-lg italic">
                  &ldquo;{polaroid.quote}&rdquo;
                </p>

                <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2, duration: 1 }}
                    onClick={handleYes}
                    className="px-4 sm:px-6 py-2 bg-white text-black font-mono text-[11px] sm:text-xs md:text-sm tracking-widest uppercase hover:scale-105 transition-transform duration-300 rounded-sm"
                  >
                    {polaroid.btn1}
                  </motion.button>

                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.2, duration: 1 }}
                    onClick={handleYes}
                    className="px-4 sm:px-6 py-2 border border-white/20 text-white font-mono text-[11px] sm:text-xs md:text-sm tracking-widest uppercase hover:bg-white hover:text-black transition-colors duration-300 rounded-sm"
                  >
                    {polaroid.btn2}
                  </motion.button>
                </div>
              </div>

              {/* Hand-written text space on polaroid */}
              <div className="absolute bottom-6 font-serif text-neutral-500 italic text-base sm:text-lg">
                {polaroid.note}
              </div>
            </div>
          </motion.div>
        )}

        {/* The Flash & Final Message (Starlight Theme) */}
        {step === 6 && (
          <motion.div
            key="starlight"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="w-full h-full flex flex-col items-center justify-center z-[100] px-4 py-6"
          >
            {/* The Starlight Glow */}
            <div className="absolute w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute w-[300px] h-[300px] bg-yellow-500/[0.02] rounded-full blur-[80px] pointer-events-none" />

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 1.2, delayChildren: 0.3 },
                }
              }}
              className="relative z-10 max-w-xl text-center flex flex-col justify-center items-center gap-4 my-auto"
            >
              <motion.h1 
                variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 1.5, ease: "easeOut" } } }}
                className="text-2xl md:text-4xl font-serif text-neutral-200 tracking-wide"
              >
                Happy Birthday, Rukmini.
              </motion.h1>
              
              <div className="font-serif text-neutral-400 leading-relaxed space-y-3 text-sm md:text-base tracking-wide">
                <motion.p variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 1.5 } } }}>
                  Most guys just drop a comment or slide into DMs. I decided to build you an entire world instead.
                </motion.p>
                <motion.p variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 1.5 } } }}>
                  You have the kind of eyes that make people want to write poetry, and the kind of screen presence that makes everyone else invisible. I went through 1,300 photographs to build this, and honestly? It still didn't feel like enough.
                </motion.p>
                <motion.p variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 1.5 } } }}>
                  I know this is a wild way to shoot my shot, but if this little project actually made you smile... could I have the absolute honor of meeting you for just one day? I still need that one missing photograph.
                </motion.p>
                <motion.p variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 1.5 } } }}>
                  Keep breaking records, and keep breaking hearts. (Starting with mine).
                </motion.p>
              </div>

              <motion.div 
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 2 } } }}
                className="mt-4 flex flex-col items-center gap-1.5 font-mono text-[10px] md:text-xs uppercase tracking-[0.2em]"
              >
                <div className="w-8 h-[1px] bg-neutral-800 mb-1" />
                <p className="text-neutral-300 font-bold tracking-[0.25em]">— SOMEONE WHO STILL NEEDS THAT LAST PHOTO.</p>
              </motion.div>
            </motion.div>

            {/* Twitter / X Handle: inline on mobile, bottom-right corner on desktop */}
            <motion.a 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5, duration: 1.5 }}
              href="https://twitter.com/name_is_rr" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="mt-6 sm:mt-0 sm:absolute sm:bottom-6 sm:right-8 z-[110] font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-neutral-500 hover:text-neutral-200 transition-colors cursor-none px-3 py-1.5 rounded-full bg-neutral-900/40 border border-white/5 backdrop-blur-sm"
              data-cursor="contact"
            >
              [ TWITTER / X: @name_is_rr ]
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

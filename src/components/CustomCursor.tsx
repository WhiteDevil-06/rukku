"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [cursorText, setCursorText] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) {
      setIsTouch(true);
      return;
    }
    setMounted(true);
    let lastX = 0;
    let lastY = 0;

    const syncCursorAt = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y) as HTMLElement | null;
      const cursorTarget = el?.closest('[data-cursor]') as HTMLElement | null;
      setCursorText(cursorTarget ? cursorTarget.getAttribute('data-cursor') : null);
    };

    const updateCursor = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      setPosition({ x: lastX, y: lastY });
      setIsVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest('[data-cursor]') as HTMLElement | null;
      setCursorText(cursorTarget ? cursorTarget.getAttribute('data-cursor') : null);
    };

    const handleDomChangeSync = () => {
      requestAnimationFrame(() => syncCursorAt(lastX, lastY));
      setTimeout(() => syncCursorAt(lastX, lastY), 80);
    };

    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);

    // Support instant programmatic updates without requiring mouse movement
    const handleCustomCursorChange = (e: CustomEvent<{ text: string | null }>) => {
      setCursorText(e.detail?.text ?? null);
    };

    window.addEventListener("mousemove", updateCursor);
    window.addEventListener("click", handleDomChangeSync, true);
    window.addEventListener("scroll", handleDomChangeSync, { passive: true });
    document.body.addEventListener("mouseenter", handleMouseEnter);
    document.body.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("set-custom-cursor" as any, handleCustomCursorChange);

    // Watch for theme changes AND any DOM / data-cursor changes under the cursor
    let rafPending = false;
    const observer = new MutationObserver(() => {
      setIsLight(document.body.classList.contains('cursor-light'));
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          syncCursorAt(lastX, lastY);
        });
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'data-cursor'],
    });

    return () => {
      window.removeEventListener("mousemove", updateCursor);
      window.removeEventListener("click", handleDomChangeSync, true);
      window.removeEventListener("scroll", handleDomChangeSync);
      document.body.removeEventListener("mouseenter", handleMouseEnter);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("set-custom-cursor" as any, handleCustomCursorChange);
      observer.disconnect();
    };
  }, []);

  if (!mounted || isTouch) return null;

  const isLongCaption = Boolean(cursorText && cursorText.length > 22);

  return (
    <motion.div
      className="pointer-events-none fixed top-0 left-0 z-[9999] flex items-center justify-center"
      animate={{
        x: position.x,
        y: position.y,
        opacity: isVisible ? 1 : 0
      }}
      transition={{
        type: "spring",
        stiffness: 1000,
        damping: 50,
        mass: 0.1
      }}
    >
      {/* The core dot */}
      <div className={`w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 transition-colors duration-300 ${isLight ? 'bg-black' : 'bg-white mix-blend-difference'}`} />
      
      {/* The typography follower */}
      <AnimatePresence>
        {cursorText && (
          <motion.div
            initial={{ opacity: 0, x: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 15, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: 5, filter: "blur(4px)" }}
            className={`absolute left-0 top-0 backdrop-blur-md border transition-colors duration-300 ${
              isLongCaption
                ? 'w-max max-w-[260px] whitespace-normal font-serif italic text-xs leading-snug px-3.5 py-2 rounded-xl normal-case tracking-normal'
                : 'whitespace-nowrap font-mono text-xs tracking-widest uppercase px-3 py-1 rounded-full'
            } ${isLight ? 'text-black bg-white/75 border-black/10 shadow-sm' : 'text-white bg-black/70 border-white/15 shadow-lg'}`}
            style={{ y: '-50%' }}
          >
            {cursorText}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

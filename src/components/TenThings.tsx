"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { TRADITIONAL_PHOTO } from "@/lib/photos";
import { PHOTO_CAPTIONS } from "@/lib/captions";

// Particle type for gold dust sparks
interface Sparkle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

// --- SECTION 1: TRADITIONAL PORTRAIT (Silky Feathered Paint to Reveal) ---
function TraditionalWorld({ onRevealed }: { onRevealed: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [revealPercentage, setRevealPercentage] = useState(0);

  const isPointerDownRef = useRef(false);
  const pointsRef = useRef<{ x: number; y: number }[]>([]);
  const strokeCountRef = useRef(0);
  const particlesRef = useRef<Sparkle[]>([]);
  const animFrameRef = useRef<number | null>(null);

  // Initialize cover canvas with rich velvet gold-dust texture
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Luxurious warm metallic charcoal gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#1f1a16");
    gradient.addColorStop(0.35, "#2b231d");
    gradient.addColorStop(0.7, "#1a1512");
    gradient.addColorStop(1, "#120f0d");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle metallic gold leaf sheen overlay
    const radial = ctx.createRadialGradient(width * 0.5, height * 0.4, 30, width * 0.5, height * 0.4, width * 0.7);
    radial.addColorStop(0, "rgba(218, 165, 32, 0.14)");
    radial.addColorStop(0.5, "rgba(180, 130, 20, 0.05)");
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);

    // Realistic gold dust specks
    for (let i = 0; i < 450; i++) {
      const rx = Math.random() * width;
      const ry = Math.random() * height;
      const size = Math.random() > 0.8 ? 2 : 1;
      const gold = Math.random();
      ctx.fillStyle = gold > 0.6 
        ? "rgba(235, 195, 60, 0.28)" 
        : gold > 0.3 
        ? "rgba(200, 160, 40, 0.15)" 
        : "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(rx, ry, size, size);
    }

    // Elegant typography hint
    ctx.font = "300 italic 16px Cormorant Garamond, serif";
    ctx.fillStyle = "rgba(230, 215, 190, 0.45)";
    ctx.textAlign = "center";
    ctx.letterSpacing = "2px";
    ctx.fillText("paint to reveal", width / 2, height / 2 - 2);

    ctx.font = "300 10px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(218, 165, 32, 0.35)";
    ctx.fillText("✦", width / 2, height / 2 + 18);
  }, []);

  // Floating gold sparkles animation loop
  useEffect(() => {
    const pCanvas = particleCanvasRef.current;
    if (!pCanvas) return;
    const pCtx = pCanvas.getContext("2d");
    if (!pCtx) return;

    let active = true;

    const renderParticles = () => {
      if (!active) return;
      pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03; // Soft gravity
        p.alpha -= 0.022; // Smooth fade

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        pCtx.save();
        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        pCtx.fillStyle = p.color.replace("ALPHA", p.alpha.toFixed(2));
        pCtx.shadowBlur = 6;
        pCtx.shadowColor = "rgba(255, 215, 0, 0.8)";
        pCtx.fill();
        pCtx.restore();
      }

      animFrameRef.current = requestAnimationFrame(renderParticles);
    };

    animFrameRef.current = requestAnimationFrame(renderParticles);

    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Spawn magical gold dust sparkles on brush drag
  const spawnSparkles = (x: number, y: number) => {
    const pCanvas = particleCanvasRef.current;
    if (!pCanvas) return;

    const colors = [
      "rgba(255, 223, 100, ALPHA)",
      "rgba(218, 165, 32, ALPHA)",
      "rgba(255, 255, 255, ALPHA)",
      "rgba(240, 200, 80, ALPHA)",
    ];

    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 1.5 + 0.5;
      particlesRef.current.push({
        id: Math.random(),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        size: Math.random() * 2 + 1,
        alpha: 0.9,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  };

  // True 1:1 progress measurement
  const calculateProgress = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    let transparentCount = 0;
    const stepSize = 16;
    let totalSampled = 0;

    for (let i = 3; i < data.length; i += stepSize) {
      totalSampled++;
      // Only count when the veil is genuinely cleared (alpha < 30)
      if (data[i] < 30) {
        transparentCount++;
      }
    }

    // Scale smoothly 0-100% against the 85% completion threshold so there's no sudden jump at 85%
    const trueRatio = transparentCount / totalSampled;
    const targetThreshold = 0.85;
    const progress = Math.min(100, Math.round((trueRatio / targetThreshold) * 100));

    setRevealPercentage(progress);

    if (progress >= 100) {
      setRevealed(true);
      onRevealed();
    }
  }, [onRevealed]);

  // Silky smooth feathered stroke using radial gradients & quadratic curves
  const paintStroke = useCallback((currentPoint: { x: number; y: number }) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points = pointsRef.current;
    points.push(currentPoint);

    // Feathered brush radius
    const brushRadius = 38;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";

    if (points.length < 3) {
      // Single soft dab
      const radGrd = ctx.createRadialGradient(
        currentPoint.x, currentPoint.y, 0,
        currentPoint.x, currentPoint.y, brushRadius
      );
      radGrd.addColorStop(0, "rgba(0, 0, 0, 1)");
      radGrd.addColorStop(0.65, "rgba(0, 0, 0, 0.9)");
      radGrd.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = radGrd;
      ctx.beginPath();
      ctx.arc(currentPoint.x, currentPoint.y, brushRadius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Silky Bézier interpolation between midpoints
      const p1 = points[points.length - 2];
      const p2 = points[points.length - 1];
      const midPoint = {
        x: (p1.x + p2.x) / 2,
        y: (p1.y + p2.y) / 2,
      };

      // Stamp soft feathered radial circles along the interpolated curve
      const dx = midPoint.x - p1.x;
      const dy = midPoint.y - p1.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.floor(dist / 8));

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const ix = p1.x + dx * t;
        const iy = p1.y + dy * t;

        const radGrd = ctx.createRadialGradient(
          ix, iy, 0,
          ix, iy, brushRadius
        );
        radGrd.addColorStop(0, "rgba(0, 0, 0, 1)");
        radGrd.addColorStop(0.65, "rgba(0, 0, 0, 0.85)");
        radGrd.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = radGrd;
        ctx.beginPath();
        ctx.arc(ix, iy, brushRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Spawn tiny golden sparks
    spawnSparkles(currentPoint.x, currentPoint.y);

    strokeCountRef.current++;
    if (strokeCountRef.current % 4 === 0) {
      calculateProgress(ctx, canvas.width, canvas.height);
    }
  }, [revealed, calculateProgress]);

  const handlePointerDown = (e: React.PointerEvent) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    isPointerDownRef.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    pointsRef.current = [{ x, y }];
    paintStroke({ x, y });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    paintStroke({ x, y });
  };

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
    pointsRef.current = [];
  };

  return (
    <div className="w-full flex flex-col items-center py-20 px-4">
      <div className="text-center max-w-xl mb-12">
        <p className="text-sm text-neutral-500 uppercase tracking-[0.3em] mb-4 font-mono">10.12 / The Portrait</p>
        <h2 className="text-4xl md:text-5xl font-serif text-neutral-200 mb-4">
          Traditional.
        </h2>
        <p className="text-neutral-400 font-sans text-sm md:text-base">
          {revealed 
            ? "A moment caught in timeless elegance." 
            : "Drag your brush across the canvas to gently sweep away the veil."}
        </p>
      </div>

      <div 
        ref={containerRef}
        className="relative w-[82vw] max-w-[384px] aspect-[3/4] rounded-sm overflow-hidden shadow-2xl border border-white/10 group select-none cursor-none touch-none transition-shadow duration-700 hover:shadow-[0_0_50px_rgba(218,165,32,0.15)]"
        data-cursor={revealed ? "revealed" : "paint me"}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* The revealed portrait photo underneath */}
        <div className="absolute inset-0 bg-neutral-900">
          <Image 
            src={TRADITIONAL_PHOTO} 
            alt="Traditional Portrait" 
            fill 
            unoptimized
            priority
            className="object-cover object-top" 
          />
        </div>

        {/* Ambient warm light vignette & subtle golden glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
        <AnimatePresence>
          {revealed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.5 }}
              className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 via-transparent to-amber-200/10 pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* The scratchable velvet canvas overlay */}
        <AnimatePresence>
          {!revealed && (
            <motion.canvas
              ref={canvasRef}
              width={384}
              height={512}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, filter: "blur(8px)" }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full touch-none cursor-none z-10"
            />
          )}
        </AnimatePresence>

        {/* Particle Canvas for Live Floating Gold Dust */}
        <canvas
          ref={particleCanvasRef}
          width={384}
          height={512}
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        />

        {/* Gold Shimmer Sweep on 100% completion */}
        <AnimatePresence>
          {revealed && (
            <motion.div
              initial={{ x: "-100%", opacity: 0.8 }}
              animate={{ x: "200%", opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/40 to-transparent skew-x-12 pointer-events-none z-30"
            />
          )}
        </AnimatePresence>

        {/* Minimal Luxury Progress Pill */}
        {!revealed && (
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-amber-200 bg-black/75 backdrop-blur-md px-3 py-1 rounded-full border border-amber-500/30 pointer-events-none shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>{revealPercentage}%</span>
          </div>
        )}
      </div>

      {/* Indicator when unlocked */}
      {revealed && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="mt-8 font-mono text-xs uppercase tracking-widest text-amber-300/80 flex items-center gap-2"
        >
          <span>The Exhibit Unlocked</span>
          <span className="text-amber-400 animate-bounce">↓</span>
        </motion.div>
      )}
    </div>
  );
}

// --- SECTION 2: THE EXHIBIT (Infinite Marquee with Center-Color Focus) ---
function CinemaWorld({ exhibitPhotos, onFinishArchives }: { exhibitPhotos?: string[]; onFinishArchives: () => void }) {
  const [centerIndex, setCenterIndex] = useState<number>(7);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isPausedRef = useRef(false);
  const isSteppingRef = useRef(false);
  const touchResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollAccRef = useRef(0);

  const baseFrames = (
    exhibitPhotos && exhibitPhotos.length >= 5
      ? exhibitPhotos
      : Array.from({ length: 5 }, (_, i) => `/photos/opt/${i + 61}.webp`)
  );

  // Repeat 3x for seamless infinite scrolling in both directions
  const filmFrames = [...baseFrames, ...baseFrames, ...baseFrames].map((url, idx) => ({
    key: `exhibit-${idx}`,
    url,
    num: (idx % baseFrames.length) + 1,
  }));

  const updateCenterFrame = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const viewportCenter = window.innerWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;

    itemRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const elCenter = rect.left + rect.width / 2;
      const dist = Math.abs(elCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });

    setCenterIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
  }, []);

  const wrapScrollIfNeeded = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const oneSetWidth = container.scrollWidth / 3;
    if (oneSetWidth <= 0) return;

    if (container.scrollLeft >= oneSetWidth * 2) {
      container.scrollLeft -= oneSetWidth;
    } else if (container.scrollLeft <= oneSetWidth * 0.15) {
      container.scrollLeft += oneSetWidth;
    }
  }, []);

  // Initialize scroll in the middle set and run smooth infinite marquee
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const initTimer = setTimeout(() => {
      const oneSetWidth = container.scrollWidth / 3;
      if (oneSetWidth > 0) {
        container.scrollLeft = oneSetWidth;
        updateCenterFrame();
      }
    }, 50);

    let rafId: number;
    const tick = () => {
      if (!isPausedRef.current && !isSteppingRef.current && container) {
        const speed = window.innerWidth < 640 ? 1.4 : 2.2;
        scrollAccRef.current += speed;
        if (scrollAccRef.current >= 1) {
          const step = Math.floor(scrollAccRef.current);
          container.scrollLeft += step;
          scrollAccRef.current -= step;
          wrapScrollIfNeeded();
          updateCenterFrame();
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(initTimer);
      if (touchResumeTimerRef.current) clearTimeout(touchResumeTimerRef.current);
      cancelAnimationFrame(rafId);
    };
  }, [updateCenterFrame, wrapScrollIfNeeded]);

  const stepCarousel = useCallback((direction: -1 | 1) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const firstCard = itemRefs.current[0];
    const gap = parseFloat(window.getComputedStyle(container).columnGap || "32") || 32;
    const stepPx = (firstCard ? firstCard.offsetWidth + gap : window.innerWidth * 0.28) * direction;

    isSteppingRef.current = true;
    wrapScrollIfNeeded();
    container.scrollBy({ left: stepPx, behavior: "smooth" });

    setTimeout(() => {
      wrapScrollIfNeeded();
      updateCenterFrame();
      isSteppingRef.current = false;
    }, 450);
  }, [updateCenterFrame, wrapScrollIfNeeded]);

  // Map keyboard ArrowLeft / ArrowRight to the Exhibit carousel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepCarousel(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepCarousel(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [stepCarousel]);

  return (
    <div className="relative w-full bg-neutral-950 py-24 flex flex-col items-center">
      <div className="text-center mb-16 px-4">
        <p className="text-sm text-neutral-500 uppercase tracking-[0.3em] mb-4 font-mono">10.12</p>
        <h3 className="font-serif text-4xl md:text-5xl text-neutral-200 mb-3">The Exhibit</h3>
        <p className="text-neutral-400 font-sans text-sm md:text-base italic">A private gallery dedicated to my favourite subject.</p>
      </div>

      <div
        className="relative w-full group max-w-7xl mx-auto px-2 sm:px-4"
        onMouseEnter={() => {
          if (window.matchMedia("(pointer: fine)").matches) isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          if (window.matchMedia("(pointer: fine)").matches) isPausedRef.current = false;
        }}
        onTouchStart={() => {
          if (touchResumeTimerRef.current) clearTimeout(touchResumeTimerRef.current);
          isPausedRef.current = true;
        }}
        onTouchEnd={() => {
          if (touchResumeTimerRef.current) clearTimeout(touchResumeTimerRef.current);
          touchResumeTimerRef.current = setTimeout(() => {
            isPausedRef.current = false;
          }, 1500);
        }}
      >
        {/* Left Arrow */}
        <button 
          onClick={() => stepCarousel(-1)}
          className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/70 text-neutral-300 hover:text-white hover:bg-black/90 backdrop-blur-md transition-all border border-white/10 shadow-xl cursor-none"
          data-cursor="scroll left"
          aria-label="Previous frame"
        >
          <span className="font-mono text-base md:text-xl leading-none -ml-0.5">{"<"}</span>
        </button>

        {/* Right Arrow */}
        <button 
          onClick={() => stepCarousel(1)}
          className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/70 text-neutral-300 hover:text-white hover:bg-black/90 backdrop-blur-md transition-all border border-white/10 shadow-xl cursor-none"
          data-cursor="scroll right"
          aria-label="Next frame"
        >
          <span className="font-mono text-base md:text-xl leading-none ml-0.5">{">"}</span>
        </button>

        {/* Edge fade vignettes for seamless marquee look */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 md:w-32 bg-gradient-to-r from-neutral-950 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 md:w-32 bg-gradient-to-l from-neutral-950 to-transparent z-10" />

        {/* Infinite Horizontal Film Strip (Center frame in color, others B&W) */}
        <div 
          ref={scrollContainerRef}
          onScroll={() => {
            wrapScrollIfNeeded();
            updateCenterFrame();
          }}
          className="w-full flex overflow-x-auto scrollbar-hide py-10 md:py-12 gap-8 md:gap-10"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {filmFrames.map((frame, index) => {
            const isCenter = (centerIndex % baseFrames.length) === (index % baseFrames.length);
            return (
              <div 
                key={frame.key}
                ref={(el) => { itemRefs.current[index] = el; }}
                className="relative flex-shrink-0 w-[56vw] sm:w-[36vw] md:w-[22vw] aspect-[3/4] bg-neutral-900 border-y-[16px] border-black shadow-2xl flex flex-col justify-between p-2.5 cursor-none rounded-sm"
                data-cursor={PHOTO_CAPTIONS[frame.url] ?? "a favourite"}
              >
                {/* Top perforations */}
                <div className="absolute top-[-12px] left-0 right-0 flex justify-between px-3 opacity-60">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={`t-${i}`} className="w-2.5 h-2 bg-neutral-800 rounded-xs" />
                  ))}
                </div>

                {/* Inside Frame Content */}
                <motion.div 
                  animate={{
                    scale: isCenter ? 1.05 : 0.94,
                    filter: isCenter ? "brightness(1) grayscale(0%)" : "brightness(0.45) grayscale(100%)"
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="relative w-full h-full bg-black overflow-hidden rounded-xs"
                >
                  <Image 
                    src={frame.url} 
                    alt={`Archived Moment ${frame.num}`} 
                    fill 
                    unoptimized
                    className="object-cover object-top" 
                  />
                </motion.div>

                {/* Bottom perforations */}
                <div className="absolute bottom-[-12px] left-0 right-0 flex justify-between px-3 opacity-60">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={`b-${i}`} className="w-2.5 h-2 bg-neutral-800 rounded-xs" />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active frame caption for mobile/tablet touch devices (no hover) */}
      <div className="lg:hidden mt-4 px-6 max-w-md text-center min-h-[2.5rem] flex items-center justify-center">
        <p className="font-serif italic text-sm text-neutral-300 transition-opacity duration-300">
          {filmFrames[centerIndex] ? (PHOTO_CAPTIONS[filmFrames[centerIndex].url] ?? "") : ""}
        </p>
      </div>

      {/* Button to proceed to the Finale once ready */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="mt-12 flex flex-col items-center"
      >
        <button
          onClick={onFinishArchives}
          className="px-8 py-3 rounded-full border border-white/20 text-xs font-mono tracking-[0.25em] uppercase text-neutral-300 hover:text-white hover:border-white/50 hover:scale-105 transition-all duration-300 bg-white/5 backdrop-blur-sm cursor-none"
          data-cursor="view finale"
        >
          [ Continue to The Finale ]
        </button>
      </motion.div>
    </div>
  );
}

export default function TenThings({ exhibitPhotos, onComplete }: { exhibitPhotos?: string[]; onComplete: () => void }) {
  const [paintUnlocked, setPaintUnlocked] = useState(false);

  const handlePaintDone = () => {
    setPaintUnlocked(true);
    // Smoothly scroll down towards Archives
    setTimeout(() => {
      window.scrollBy({ top: 400, behavior: "smooth" });
    }, 600);
  };

  return (
    <div className="w-full pt-16 flex flex-col items-center">
      <TraditionalWorld onRevealed={handlePaintDone} />
      
      {/* Locked until paint section reaches 100% */}
      <AnimatePresence>
        {paintUnlocked && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="w-full"
          >
            <CinemaWorld exhibitPhotos={exhibitPhotos} onFinishArchives={onComplete} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

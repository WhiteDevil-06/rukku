"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { PHOTO_CAPTIONS } from "@/lib/captions";

const ASPECT_RATIOS = ["3/4", "4/5", "2/3", "5/6"];

type PhotoItem = {
  id: number;
  url: string;
  rotation: number;
  aspectRatio: string;
  caption: string;
};

export default function Playground({ photos }: { photos?: string[] }) {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [colCount, setColCount] = useState(5);

  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth >= 1024) setColCount(5);
      else if (window.innerWidth >= 640) setColCount(3);
      else setColCount(2);
    };
    updateCols();
    window.addEventListener("resize", updateCols);
    return () => window.removeEventListener("resize", updateCols);
  }, []);

  const photoItems = useMemo<PhotoItem[]>(() => {
    const urls = photos && photos.length > 0
      ? photos
      : Array.from({ length: 50 }, (_, i) => `/photos/opt/${i + 1}.webp`);

    return urls.map((url, i) => ({
      id: i,
      url,
      rotation: ((i * 7) % 7) - 3, // Gentle organic -3deg to +3deg tilt
      aspectRatio: ASPECT_RATIOS[i % ASPECT_RATIOS.length],
      caption: PHOTO_CAPTIONS[url] ?? "A frame worth keeping forever."
    }));
  }, [photos]);

  // Distribute photos into whichever column is currently shortest so all columns end evenly
  const columns = useMemo(() => {
    const cols: PhotoItem[][] = Array.from({ length: colCount }, () => []);
    const heights = Array.from({ length: colCount }, (_, c) => (c % 2 === 1 ? 0.15 : 0));

    photoItems.forEach((item) => {
      let shortestCol = 0;
      for (let c = 1; c < colCount; c++) {
        if (heights[c] < heights[shortestCol]) {
          shortestCol = c;
        }
      }
      cols[shortestCol].push(item);
      const [w, h] = item.aspectRatio.split("/").map(Number);
      heights[shortestCol] += h / w + 0.18;
    });

    return cols;
  }, [photoItems, colCount]);

  // Lock body scroll, sync cursor, and close on Escape key
  useEffect(() => {
    if (selectedPhoto) {
      document.body.style.overflow = "hidden";
      window.dispatchEvent(new CustomEvent("set-custom-cursor", { detail: { text: "close" } }));
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setSelectedPhoto(null);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
      window.dispatchEvent(new CustomEvent("set-custom-cursor", { detail: { text: null } }));
    }
  }, [selectedPhoto]);

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 py-20 min-h-screen">
      <div className="text-center mb-20 relative">
        <p className="text-sm text-neutral-500 uppercase tracking-[0.3em] mb-4 font-mono">10.12</p>
        <h1 className="text-5xl md:text-7xl font-serif text-neutral-200">
          The 50 Moments
        </h1>
        <p className="mt-4 text-neutral-400 font-sans italic">
          Pages from a personal diary. Click any memory to view.
        </p>
      </div>

      {/* Balanced Personal Diary Masonry */}
      <div className="flex gap-3.5 sm:gap-5 md:gap-7 items-start">
        {columns.map((col, colIdx) => (
          <div
            key={`col-${colIdx}`}
            className={`flex-1 flex flex-col gap-4 sm:gap-6 md:gap-8 ${colIdx % 2 === 1 ? "mt-5 sm:mt-6 md:mt-10" : ""}`}
          >
            {col.map((photo) => (
              <motion.div
                key={photo.id}
                data-cursor="click"
                layoutId={`photo-${photo.id}`}
                whileHover={!selectedPhoto ? { scale: 1.05, zIndex: 20, rotate: 0, y: -4 } : {}}
                initial={{ opacity: 0, y: 24 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotate: photo.rotation,
                }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 22,
                  delay: Math.min(photo.id * 0.015, 0.6),
                }}
                onClick={() => setSelectedPhoto(photo)}
                className="relative bg-[#151412] p-1.5 pb-5 sm:p-2 sm:pb-6 rounded-xs shadow-[0_14px_35px_rgba(0,0,0,0.65)] border border-white/10 z-0 transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(0,0,0,0.9)] hover:border-amber-200/20"
                style={{ cursor: "none" }}
              >
                <div
                  className="relative w-full overflow-hidden bg-neutral-900 rounded-xs"
                  style={{ aspectRatio: photo.aspectRatio }}
                >
                  <Image
                    src={photo.url}
                    alt={`Moment ${photo.id + 1}`}
                    fill
                    loading={photo.id < 10 ? "eager" : "lazy"}
                    unoptimized
                    className="object-cover object-top opacity-90 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  />
                </div>
                <div className="absolute bottom-1.5 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <span className="font-mono text-[9px] tracking-[0.2em] text-neutral-500">
                    #{String(photo.id + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[9px] text-amber-400/50">✦</span>
                </div>
              </motion.div>
            ))}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedPhoto && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-neutral-950/90 backdrop-blur-md"
              onClick={() => setSelectedPhoto(null)}
              data-cursor="close"
              style={{ cursor: "none" }}
            />

            <motion.div
              layoutId={`photo-${selectedPhoto.id}`}
              className="relative bg-[#151412] p-3 pb-10 rounded-xs shadow-2xl z-10 border border-white/10 max-w-[90vw]"
              style={{ cursor: "none" }}
              onClick={() => setSelectedPhoto(null)}
              data-cursor="close"
            >
              <div
                className="relative overflow-hidden bg-neutral-900 rounded-xs"
                style={{
                  height: "min(62dvh, 540px)",
                  maxWidth: "82vw",
                  aspectRatio: selectedPhoto.aspectRatio,
                }}
              >
                <Image
                  src={selectedPhoto.url}
                  alt={`Moment ${selectedPhoto.id + 1}`}
                  fill
                  unoptimized
                  className="object-cover object-top pointer-events-none"
                />
              </div>
              <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center font-mono text-[10px] tracking-[0.25em] text-neutral-400">
                <span>MOMENT #{String(selectedPhoto.id + 1).padStart(2, "0")}</span>
                <span>10.12</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ delay: 0.2 }}
              className="relative z-10 mt-6 max-w-lg text-center font-serif italic text-sm md:text-base text-neutral-200 bg-neutral-900/80 px-6 py-2.5 rounded-full border border-white/10 shadow-xl"
            >
              {selectedPhoto.caption}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

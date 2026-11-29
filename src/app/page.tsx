"use client";

import { useState, useEffect } from "react";
import OpeningSequence from "@/components/OpeningSequence";
import Playground from "@/components/Playground";
import DarkRoomGame from "@/components/DarkRoomGame";
import TenThings from "@/components/TenThings";
import Finale from "@/components/Finale";
import AudioPlayer from "@/components/AudioPlayer";
import { getShuffledPhotoPool, preloadPhotoPool, PhotoPool } from "@/lib/photos";
import { motion } from "framer-motion";

export default function Home() {
  const [introComplete, setIntroComplete] = useState(false);
  const [darkRoomComplete, setDarkRoomComplete] = useState(false);
  const [archivesComplete, setArchivesComplete] = useState(false);
  const [photoPool, setPhotoPool] = useState<PhotoPool | null>(null);

  // Randomize photos 1-65 on every page refresh (client-side only)
  useEffect(() => {
    setPhotoPool(getShuffledPhotoPool());
  }, []);

  // Smoothly unlock TenThings below without yanking the user away from RUKKU
  // (She can admire RUKKU and click Continue when ready)

  // Automatically guide the user down to Finale when Archives finishes
  useEffect(() => {
    if (archivesComplete) {
      setTimeout(() => {
        window.scrollBy({ top: window.innerHeight * 0.9, behavior: "smooth" });
      }, 500);
    }
  }, [archivesComplete]);

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-50 w-full overflow-x-hidden">
      <AudioPlayer shouldPlay={introComplete} />
      {!introComplete ? (
        <OpeningSequence
          onStart={() => {
            if (photoPool) preloadPhotoPool(photoPool);
          }}
          onComplete={() => setIntroComplete(true)}
        />
      ) : (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ duration: 2 }}
          className="w-full flex flex-col"
        >
          <Playground photos={photoPool?.playgroundPhotos} />
          <DarkRoomGame photos={photoPool?.darkRoomPhotos} onComplete={() => setDarkRoomComplete(true)} />
          {darkRoomComplete && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5 }}>
              <TenThings exhibitPhotos={photoPool?.exhibitPhotos} onComplete={() => setArchivesComplete(true)} />
              {archivesComplete && <Finale />}
            </motion.div>
          )}
        </motion.div>
      )}
    </main>
  );
}

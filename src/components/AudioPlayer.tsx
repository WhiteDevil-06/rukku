"use client";

import { useEffect, useState, useCallback } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function AudioPlayer({ shouldPlay }: { shouldPlay: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const getAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined") return null;
    if (!(window as any).__bgAudio) {
      const audio = new Audio("/music.mp3");
      audio.loop = true;
      audio.volume = 0.55;
      audio.muted = false;
      (window as any).__bgAudio = audio;
    }
    return (window as any).__bgAudio;
  }, []);

  const toggleMute = useCallback(() => {
    const audio = getAudio();
    if (!audio) return;

    if (audio.paused && shouldPlay) {
      audio.muted = false;
      setIsMuted(false);
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
      return;
    }

    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  }, [getAudio, shouldPlay]);

  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;

    if (shouldPlay) {
      // Respect user's explicit mute choice: only keep muted if user actively muted it
      setIsMuted(audio.muted);
      if (audio.paused) {
        audio.play().then(() => setIsPlaying(true)).catch(() => {});
      } else {
        setIsPlaying(true);
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === "m" || e.key === "M" || e.key === "VolumeMute") {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shouldPlay, getAudio, toggleMute]);

  if (!shouldPlay) return null;

  return (
    <button
      onClick={toggleMute}
      className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[9990] flex items-center gap-2 bg-neutral-900/60 hover:bg-neutral-800/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full text-neutral-300 transition-all duration-300 hover:scale-105 cursor-pointer shadow-lg select-none"
      data-cursor={isMuted ? "unmute (m)" : "mute (m)"}
      title="Toggle sound (or press 'M')"
      aria-label="Toggle background music"
    >
      {isMuted || !isPlaying ? (
        <VolumeX className="w-4 h-4 text-neutral-400" />
      ) : (
        <Volume2 className="w-4 h-4 text-amber-300 animate-pulse" />
      )}
      <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
        {isMuted || !isPlaying ? "Muted" : "Music"}
        <span className="hidden sm:inline"> [M]</span>
      </span>
    </button>
  );
}

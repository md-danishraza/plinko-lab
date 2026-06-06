// hooks/useSound.ts
import { soundSynth } from "@/lib/sound/synth";
import { useEffect, useState, useCallback } from "react";

export function useSound() {
  const [isMuted, setIsMuted] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize audio on first user interaction
    const initAudio = () => {
      if (!isInitialized) {
        soundSynth.init();
        setIsInitialized(true);
        document.removeEventListener("click", initAudio);
        document.removeEventListener("keydown", initAudio);
      }
    };

    document.addEventListener("click", initAudio);
    document.addEventListener("keydown", initAudio);

    return () => {
      document.removeEventListener("click", initAudio);
      document.removeEventListener("keydown", initAudio);
    };
  }, [isInitialized]);

  const playPegHit = useCallback(() => {
    if (!isMuted) soundSynth.playPegHit();
  }, [isMuted]);

  const playLanding = useCallback(
    (multiplier: number) => {
      if (!isMuted) soundSynth.playLanding(multiplier);
    },
    [isMuted]
  );

  const playWin = useCallback(() => {
    if (!isMuted) soundSynth.playWin();
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
    soundSynth.setMuted(!isMuted);
  }, [isMuted]);

  return {
    isMuted,
    toggleMute,
    playPegHit,
    playLanding,
    playWin,
  };
}

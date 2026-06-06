// hooks/useKeyboard.ts
import { useEffect } from "react";

interface KeyboardOptions {
  onLeft?: () => void;
  onRight?: () => void;
  onSpace?: () => void;
  onEscape?: () => void;
  enabled?: boolean;
}

export function useKeyboard({
  onLeft,
  onRight,
  onSpace,
  onEscape,
  enabled = true,
}: KeyboardOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          onLeft?.();
          break;
        case "ArrowRight":
          e.preventDefault();
          onRight?.();
          break;
        case " ":
        case "Space":
          e.preventDefault();
          onSpace?.();
          break;
        case "Escape":
          onEscape?.();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onLeft, onRight, onSpace, onEscape, enabled]);
}

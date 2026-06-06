// hooks/useGameEngine.ts
import { useState, useCallback, useRef } from "react";
import type { PathDecision } from "@/lib/engine/pathFinder";

interface GameState {
  isDropping: boolean;
  currentPosition: { x: number; y: number } | null;
  currentRow: number;
  path: PathDecision[] | null;
  finalBin: number | null;
  payoutMultiplier: number;
}

export function useGameEngine() {
  const [gameState, setGameState] = useState<GameState>({
    isDropping: false,
    currentPosition: null,
    currentRow: 0,
    path: null,
    finalBin: null,
    payoutMultiplier: 0,
  });

  const animationFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  // Calculate pixel positions from path decisions
  const calculatePositions = useCallback(
    (
      path: PathDecision[],
      dropColumn: number,
      boardWidth: number = 800,
      boardHeight: number = 600,
      rows: number = 12
    ) => {
      const binWidth = boardWidth / 13;
      const rowSpacing = (boardHeight - 100) / rows;
      const startX = dropColumn * binWidth + binWidth / 2;
      const startY = 50;

      const positions: {
        x: number;
        y: number;
        row: number;
        decision: PathDecision;
      }[] = [];
      let currentX = startX;
      let currentY = startY;

      for (let i = 0; i < path.length; i++) {
        const decision = path[i];
        const stepX = decision === "R" ? 25 : -25;
        const nextX = currentX + stepX;
        const nextY = currentY + rowSpacing;

        positions.push({
          x: nextX,
          y: nextY,
          row: i,
          decision,
        });

        currentX = nextX;
        currentY = nextY;
      }

      return { positions, finalX: currentX, finalY: currentY };
    },
    []
  );

  const startDrop = useCallback(
    (
      path: PathDecision[],
      dropColumn: number,
      onRowHit: (row: number) => void,
      onComplete: (finalBin: number) => void
    ) => {
      if (gameState.isDropping) return;

      setGameState((prev) => ({
        ...prev,
        isDropping: true,
        path,
        currentRow: 0,
      }));

      let currentRow = 0;
      const interval = setInterval(() => {
        if (currentRow < path.length) {
          onRowHit(currentRow);
          currentRow++;
          setGameState((prev) => ({ ...prev, currentRow }));
        } else {
          clearInterval(interval);
          const finalBin = path.filter((d) => d === "R").length;
          setGameState((prev) => ({
            ...prev,
            isDropping: false,
            finalBin,
          }));
          onComplete(finalBin);
        }
      }, 150);

      return () => clearInterval(interval);
    },
    [gameState.isDropping]
  );

  const reset = useCallback(() => {
    setGameState({
      isDropping: false,
      currentPosition: null,
      currentRow: 0,
      path: null,
      finalBin: null,
      payoutMultiplier: 0,
    });
  }, []);

  return {
    gameState,
    calculatePositions,
    startDrop,
    reset,
  };
}

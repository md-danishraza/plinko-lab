// components/game/PlinkoBoard.tsx
'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';

interface PlinkoBoardProps {
  rows?: number;
  dropColumn: number;
  isDropping: boolean;
  path: string[] | null;
  finalBin: number | null;
  onAnimationComplete?: (binIndex: number, multiplier: number) => void;
  onRowHit?: () => void;
  isGoldenBall?: boolean;
}

const PAYOUT_MULTIPLIERS = [5.6, 2.8, 1.6, 1.2, 1, 0.8, 0.5, 0.8, 1, 1.2, 1.6, 2.8, 5.6];

export function PlinkoBoard({
  rows = 12,
  dropColumn,
  isDropping,
  path,
  finalBin,
  onAnimationComplete,
  onRowHit,
  isGoldenBall = false,
}: PlinkoBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [highlightedBin, setHighlightedBin] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  
  // Guard to prevent Framer Motion from double-firing the completion event
  const hasCompletedRef = useRef(false);

  const boardWidth = 800;
  const boardHeight = 600;
  const binWidth = boardWidth / 13;
  const rowSpacing = 40; 
  const startY = 40; 

  // Reset the guard when a new drop starts
  useEffect(() => {
    if (isDropping) {
      hasCompletedRef.current = false;
      setHighlightedBin(null);
    }
  }, [isDropping]);

  // 1. Draw True Pyramid Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, boardWidth, boardHeight);

    // Draw Triangular Peg Layout (Pyramid)
    ctx.fillStyle = '#4a4a4a';
    for (let row = 0; row < rows; row++) {
      const pegsInRow = row + 1; // Row 0 has 1 peg, Row 11 has 12 pegs
      
      // Calculate starting X to perfectly center the row of pegs
      const rowStartX = (boardWidth / 2) - ((pegsInRow - 1) * (binWidth / 2));

      for (let peg = 0; peg < pegsInRow; peg++) {
        const x = rowStartX + (peg * binWidth);
        const y = startY + row * rowSpacing;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Bins at bottom
    for (let bin = 0; bin <= 12; bin++) {
      const x = bin * binWidth;
      const y = boardHeight - 60;
      const multiplier = PAYOUT_MULTIPLIERS[bin];

      const isHighlighted = highlightedBin === bin;
      
      ctx.fillStyle = isHighlighted ? '#ffffff' : (multiplier >= 2 ? '#ff6b35' : '#2a2a2a');
      ctx.fillRect(x + 2, y, binWidth - 4, 50);

      ctx.fillStyle = isHighlighted ? '#000000' : (multiplier >= 2 ? '#ffffff' : '#888888');
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${multiplier}x`, x + binWidth / 2, y + 30);
    }
  }, [boardWidth, boardHeight, rows, binWidth, startY, rowSpacing, highlightedBin]);

  // 2. Generate Animation Keyframes
  const keyframes = useMemo(() => {
    if (!path) return null;

    const xPath: string[] = [];
    const yPath: string[] = [];
    
    // FIX: The ball MUST physically drop from the top center apex to match the backend math
    let currentX = boardWidth / 2;
    let currentY = startY;

    xPath.push(`${(currentX / boardWidth) * 100}%`);
    yPath.push(`${(currentY / boardHeight) * 100}%`);

    path.forEach((direction) => {
      // Move half a bin width left or right
      currentX += direction === 'R' ? (binWidth / 2) : -(binWidth / 2);
      currentY += rowSpacing;

      xPath.push(`${(currentX / boardWidth) * 100}%`);
      yPath.push(`${(currentY / boardHeight) * 100}%`);
    });

    // Add a final little drop so it plops visually into the bin
    currentY += 25;
    xPath.push(`${(currentX / boardWidth) * 100}%`);
    yPath.push(`${(currentY / boardHeight) * 100}%`);

    return { x: xPath, y: yPath };
  }, [path, boardWidth, boardHeight, startY, rowSpacing, binWidth]);

  // 3. Handle Completion (With Double-Fire Guard)
  const handleComplete = () => {
    if (finalBin !== null && !hasCompletedRef.current) {
      hasCompletedRef.current = true; // Lock it so it only fires once
      setHighlightedBin(finalBin);
      const multiplier = PAYOUT_MULTIPLIERS[finalBin];

      if (!prefersReducedMotion) {
        confetti({
          particleCount: isGoldenBall ? 300 : (multiplier >= 5 ? 150 : 50),
          spread: isGoldenBall ? 100 : 60,
          origin: { y: 0.8, x: (finalBin + 0.5) / 13 },
          colors: isGoldenBall ? ['#ffd700', '#ffaa00', '#ffffff'] : ['#ff6b35', '#ffffff'],
          disableForReducedMotion: true
        });
      }
      
      onAnimationComplete?.(finalBin, multiplier);
    }
  };

  return (
    <div className="relative w-full max-w-4xl aspect-[4/3] bg-[#121212] rounded-xl overflow-hidden shadow-2xl border border-white/10">
      <canvas
        ref={canvasRef}
        width={boardWidth}
        height={boardHeight}
        className="absolute inset-0 w-full h-full object-contain"
      />

      <AnimatePresence>
        {isDropping && keyframes && (
          <motion.div
            initial={{ left: keyframes.x[0], top: keyframes.y[0], scale: 0 }}
            animate={{ left: keyframes.x, top: keyframes.y, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.1 : 2.5,
              ease: "linear",
              times: Array.from({ length: keyframes.x.length }, (_, i) => i / (keyframes.x.length - 1)),
            }}
            onUpdate={(latest) => {
              if (!prefersReducedMotion && typeof latest.top === 'string') {
                 const pct = parseFloat(latest.top);
                 if (pct % (rowSpacing / boardHeight * 100) < 1) {
                   onRowHit?.();
                 }
              }
            }}
            onAnimationComplete={handleComplete}
            className={`absolute w-4 h-4 sm:w-6 sm:h-6 -ml-2 -mt-2 sm:-ml-3 sm:-mt-3 rounded-full z-10 ${
              isGoldenBall 
                ? "bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-600 shadow-[0_0_30px_rgba(255,215,0,1)]" 
                : "bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)]"
            }`}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface PlinkoBoardProps {
  rows?: number;
  dropColumn: number;
  isDropping: boolean;
  path: string[] | null;
  finalBin: number | null;
  onAnimationComplete?: (binIndex: number, multiplier: number) => void;
  onRowHit?: (row: number) => void;
}

// Ensure this matches your actual multipliers
const PAYOUT_MULTIPLIERS = [5.6, 2.8, 1.6, 1.2, 1, 0.8, 0.5, 0.8, 1, 1.2, 1.6, 2.8, 5.6];

export function PlinkoBoard({
  rows = 12,
  dropColumn,
  isDropping,
  path,
  finalBin,
  onAnimationComplete,
  onRowHit,
}: PlinkoBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [highlightedBin, setHighlightedBin] = useState<number | null>(null);
  const [keyframes, setKeyframes] = useState<{ x: string[]; y: string[] } | null>(null);

  // Internal logical resolution (scales responsively via CSS)
  const boardWidth = 800;
  const boardHeight = 600;
  const binWidth = boardWidth / 13;
  const startY = 40;
  const rowSpacing = (boardHeight - 100) / rows;

  // 1. Draw the static board
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, boardWidth, boardHeight);

    // Brutalist background
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, boardWidth, boardHeight);

    // Draw border
    ctx.strokeStyle = '#ff6b35';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, boardWidth - 10, boardHeight - 10);

    // Draw a staggered peg grid
    for (let row = 0; row < rows; row++) {
      // Alternating rows create the Plinko layout
      const isEvenRow = row % 2 === 0;
      const pegsInRow = isEvenRow ? 14 : 13;

      for (let peg = 0; peg < pegsInRow; peg++) {
        const x = isEvenRow ? peg * binWidth : peg * binWidth + binWidth / 2;
        const y = startY + row * rowSpacing;

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6b35';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Draw bins
    for (let bin = 0; bin <= 12; bin++) {
      const x = bin * binWidth;
      const y = boardHeight - 60;
      const multiplier = PAYOUT_MULTIPLIERS[bin];

      let color = '#4ecdc4';
      if (multiplier >= 5) color = '#ff3366';
      else if (multiplier >= 2) color = '#ff6b35';
      else if (multiplier >= 1) color = '#ffd93d';

      const isHighlighted = highlightedBin === bin;

      ctx.fillStyle = isHighlighted ? '#ffffff' : color;
      ctx.fillRect(x, y, binWidth, 50);

      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, binWidth, 50);

      // Multiplier text
      ctx.fillStyle = isHighlighted ? '#000000' : '#fff';
      ctx.font = 'bold 14px "Space Grotesk", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${multiplier}x`, x + binWidth / 2, y + 30);
    }
  }, [boardWidth, boardHeight, rows, startY, rowSpacing, binWidth, highlightedBin]);

  // 2. Calculate Animation Keyframes upfront
  useEffect(() => {
    if (!isDropping || !path) {
      if (!isDropping && finalBin !== null) {
        setHighlightedBin(finalBin);
      }
      setKeyframes(null);
      return;
    }

    setHighlightedBin(null);

    const xPath: string[] = [];
    const yPath: string[] = [];
    let currentColumn = dropColumn;

    // Start Position
    xPath.push(`${((currentColumn * binWidth + binWidth / 2) / boardWidth) * 100}%`);
    yPath.push(`${(startY / boardHeight) * 100}%`);

    // Calculate exact hit points for every row
    path.forEach((direction, step) => {
      currentColumn += direction === 'R' ? 0.5 : -0.5;
      const nextX = ((currentColumn * binWidth + binWidth / 2) / boardWidth) * 100;
      const nextY = ((startY + (step + 1) * rowSpacing) / boardHeight) * 100;

      xPath.push(`${nextX}%`);
      yPath.push(`${nextY}%`);
    });

    setKeyframes({ x: xPath, y: yPath });
  }, [isDropping, path, dropColumn, binWidth, boardWidth, startY, boardHeight, rowSpacing, finalBin]);

  // 3. Handle Animation Completion
  const handleAnimationComplete = () => {
    if (finalBin !== null) {
      setHighlightedBin(finalBin);
      const multiplier = PAYOUT_MULTIPLIERS[finalBin];

      confetti({
        particleCount: multiplier >= 5 ? 200 : 80,
        spread: 70,
        origin: { y: 0.8, x: (finalBin + 0.5) / 13 },
        colors: ['#ff3366', '#ff6b35', '#ffd93d'],
        zIndex: 100,
      });

      onAnimationComplete?.(finalBin, multiplier);
    }
  };

  return (
    // Responsive container mapping
    <div className="relative w-full max-w-4xl aspect-[4/3] brutal-card bg-black p-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={boardWidth}
        height={boardHeight}
        className="absolute inset-0 w-full h-full object-contain"
      />

      <AnimatePresence>
        {keyframes && (
          <motion.div
            key="ball"
            initial={{ 
              left: keyframes.x[0], 
              top: keyframes.y[0], 
              scale: 0 
            }}
            animate={{ 
              left: keyframes.x, 
              top: keyframes.y, 
              scale: 1 
            }}
            exit={{ scale: 0 }}
            transition={{
              duration: 2, // Total drop time
              ease: "linear",
              times: Array.from({ length: keyframes.x.length }, (_, i) => i / (keyframes.x.length - 1)), // Evenly space timing
            }}
            onAnimationComplete={handleAnimationComplete}
            // Use onUpdate to trigger sounds as it crosses Y thresholds
            onUpdate={(latest) => {
              if (typeof latest.top === 'string') {
                const percentage = parseFloat(latest.top);
                const rowIndex = Math.floor((percentage / 100) * rows);
                if (rowIndex >= 0 && rowIndex < rows) {
                  // Throttle logic inside useSound can prevent machine-gunning audio here
                  onRowHit?.(rowIndex);
                }
              }
            }}
            className="absolute w-4 h-4 sm:w-6 sm:h-6 -ml-2 -mt-2 sm:-ml-3 sm:-mt-3 rounded-full bg-gradient-to-br from-orange-400 to-red-500 z-10"
            style={{
              boxShadow: '0 0 20px rgba(255, 107, 53, 0.8)',
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
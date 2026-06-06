// components/game/EasterEggsInfo.tsx
'use client';

import { useState, useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';

export function EasterEggsInfo() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has seen this before
    const seen = localStorage.getItem('easterEggsSeen');
    if (!seen) {
      // Show after 1 second delay
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('easterEggsSeen', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-72 bg-[#1a1a1a] border border-[#ff6b35] rounded-xl shadow-2xl overflow-hidden animate-in slide-in-from-right-5 duration-300">
      {/* Header */}
      <div className="bg-[#ff6b35]/10 p-3 border-b border-[#ff6b35]/20 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-[#ffd93d]" />
          <span className="font-bold text-sm uppercase tracking-wider">Easter Eggs</span>
        </div>
        <button onClick={handleDismiss} className="text-white/50 hover:text-white transition-colors">
          <X size={14} />
        </button>
      </div>
      
      {/* Content */}
      <div className="p-3 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <kbd className="px-1.5 py-0.5 bg-black rounded text-[#ff6b35] font-mono text-[10px] font-bold border border-white/10">T</kbd>
          <span className="text-white/70">TILT Mode — Rotates the board with vintage arcade effect</span>
        </div>
        
        <div className="flex items-start gap-2">
          <div className="w-5 h-4 bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full shadow-[0_0_8px_gold]"></div>
          <span className="text-white/70">Golden Ball — Hit center 3 times in a row for golden trail</span>
        </div>
        
        <div className="flex items-start gap-2">
          <kbd className="px-1.5 py-0.5 bg-black rounded text-[#ff6b35] font-mono text-[10px] font-bold border border-white/10">🔐</kbd>
          <span className="text-white/70">Type <span className="text-[#ff6b35] font-mono">opensesame</span> for secret theme</span>
        </div>
      </div>
      
      {/* Hint */}
      <div className="bg-black/50 p-2 text-center text-[10px] text-white/30">
        Press T to tilt • Type opensesame for secret • Center drops = Golden Ball
      </div>
    </div>
  );
}
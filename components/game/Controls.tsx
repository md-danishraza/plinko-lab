// components/game/Controls.tsx
'use client';

import { useState, useEffect } from 'react';
import { Volume2, VolumeX, RefreshCw, ArrowLeftRight, Lock } from 'lucide-react';

interface ControlsProps {
  onDrop: (dropColumn: number, betCents: number, clientSeed: string) => Promise<void>;
  isDropping: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  activeCommitHex: string | null; // NEW PROP
}

const MAX_BET_CENTS = 100000;

export function Controls({ onDrop, isDropping, isMuted, toggleMute, activeCommitHex }: ControlsProps) {
  const [dropColumn, setDropColumn] = useState(6);
  const [betCents, setBetCents] = useState(100);
  const [clientSeed, setClientSeed] = useState('');

  useEffect(() => {
    setClientSeed(Math.random().toString(36).substring(2, 15));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space' && e.target === document.body) e.preventDefault();
      
      if (isDropping || !activeCommitHex) return; // Prevent drop if commit isn't ready

      if (e.key === 'ArrowLeft') setDropColumn((prev) => Math.max(0, prev - 1));
      else if (e.key === 'ArrowRight') setDropColumn((prev) => Math.min(12, prev + 1));
      else if (e.code === 'Space') onDrop(dropColumn, betCents, clientSeed);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dropColumn, betCents, clientSeed, isDropping, activeCommitHex, onDrop]);

  // Is the UI ready to allow a drop?
  const isReady = !isDropping && activeCommitHex && clientSeed;

  return (
    <div className="bg-[#1a1a1a] p-6 rounded-xl border border-white/10 flex flex-col gap-6 w-full shadow-lg">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold tracking-widest text-white uppercase">Terminal</h2>
        <button 
          onClick={toggleMute}
          className="text-white/50 hover:text-white transition-colors"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* PRO CASINO DISPLAY: Active Server Hash */}
      <div className="bg-black/50 border border-white/5 p-3 rounded flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#4ecdc4]">
          <Lock size={12} /> Active Server Hash
        </div>
        <div className="font-mono text-xs text-white/50 truncate">
          {activeCommitHex ? activeCommitHex : 'Generating new secure seed...'}
        </div>
      </div>

      {/* Target Column Selector */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-white/50 uppercase font-bold tracking-wider">
          <span>Target Bin</span>
          <span>{dropColumn}</span>
        </div>
        <div className="flex overflow-x-auto pb-2 gap-1 scrollbar-thin scrollbar-thumb-white/20">
          {Array.from({ length: 13 }, (_, i) => (
            <button
              key={i}
              onClick={() => setDropColumn(i)}
              disabled={isDropping}
              className={`
                flex-shrink-0 w-10 h-10 rounded font-mono font-bold transition-all
                ${dropColumn === i 
                  ? 'bg-[#ff6b35] text-white shadow-[0_0_10px_rgba(255,107,53,0.5)]' 
                  : 'bg-black text-white/50 border border-white/10 hover:border-white/30'}
                ${isDropping && 'opacity-50 cursor-not-allowed'}
              `}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs text-white/50 uppercase font-bold tracking-wider">
            Bet (Max {MAX_BET_CENTS.toLocaleString('en-US')}¢)
          </label>
          <input
            type="number"
            value={betCents}
            onChange={(e) => setBetCents(Math.min(MAX_BET_CENTS, Math.max(1, parseInt(e.target.value) || 0)))}
            disabled={isDropping}
            className="w-full bg-black border border-white/10 rounded p-3 text-white font-mono focus:border-[#ff6b35] outline-none transition-colors"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-xs text-white/50 uppercase font-bold tracking-wider flex justify-between">
            Client Seed
            <button onClick={() => setClientSeed(Math.random().toString(36).substring(2, 15))} disabled={isDropping}>
              <RefreshCw size={12} className="hover:text-white" />
            </button>
          </label>
          <input
            type="text"
            value={clientSeed}
            onChange={(e) => setClientSeed(e.target.value)}
            disabled={isDropping}
            className="w-full bg-black border border-white/10 rounded p-3 text-white/70 font-mono text-sm focus:border-[#ff6b35] outline-none transition-colors"
          />
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={() => onDrop(dropColumn, betCents, clientSeed)}
        disabled={!isReady}
        className={`
          w-full py-4 rounded font-bold uppercase tracking-widest transition-all
          ${!isReady
            ? 'bg-white/10 text-white/50 cursor-not-allowed' 
            : 'bg-white text-black hover:bg-[#ff6b35] hover:text-white hover:shadow-[0_0_20px_rgba(255,107,53,0.4)]'}
        `}
      >
        {!activeCommitHex ? 'Securing Server...' : isDropping ? 'Computing Trajectory...' : 'Initiate Drop'}
      </button>
    </div>
  );
}
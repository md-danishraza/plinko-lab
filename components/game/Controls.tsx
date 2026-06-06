// components/game/Controls.tsx
'use client';

import { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, RefreshCw } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import { useKeyboard } from '@/hooks/useKeyboard';

interface ControlsProps {
  onDrop: (dropColumn: number, betCents: number, clientSeed: string) => Promise<void>;
  isDropping: boolean;
}

export function Controls({ onDrop, isDropping }: ControlsProps) {
  const [dropColumn, setDropColumn] = useState(6);
  const [betCents, setBetCents] = useState(100);
  const [clientSeed, setClientSeed] = useState('');
  const { isMuted, toggleMute, playPegHit } = useSound();
  
  useEffect(() => {
    setClientSeed(Math.random().toString(36).substring(2, 15));
  }, []);
  
  useKeyboard({
    onLeft: () => setDropColumn(prev => Math.max(0, prev - 1)),
    onRight: () => setDropColumn(prev => Math.min(12, prev + 1)),
    onSpace: () => {
      if (!isDropping) {
        onDrop(dropColumn, betCents, clientSeed);
      }
    },
  });
  
  const multipliers = [5.6, 2.8, 1.6, 1.2, 1, 0.8, 0.5, 0.8, 1, 1.2, 1.6, 2.8, 5.6];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center brutal-card">
        <h2 className="text-2xl font-primary font-black uppercase tracking-wider">Controls</h2>
        <button
          onClick={toggleMute}
          className="p-2 brutal-card hover:bg-primary/10"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>
      
      {/* Drop Column */}
      <div className="brutal-card">
        <label className="block font-secondary text-sm font-bold uppercase mb-3">
          Target Bin: {dropColumn}
        </label>
        <div className="grid grid-cols-7 sm:grid-cols-13 gap-1 md:gap-2">
          {Array.from({ length: 13 }, (_, i) => (
            <button
              key={i}
              onClick={() => setDropColumn(i)}
              disabled={isDropping}
              className={`
                py-2 font-mono font-bold border-2 transition-all
                ${dropColumn === i 
                  ? 'bg-primary text-primary-foreground border-primary' 
                  : 'bg-card border-border hover:border-primary'
                }
                ${isDropping && 'opacity-50 cursor-not-allowed'}
              `}
            >
              {i}
            </button>
          ))}
        </div>
      </div>
      
      {/* Multiplier Display */}
      <div className="brutal-card overflow-x-auto">
        <label className="block font-secondary text-sm font-bold uppercase mb-3">Payouts</label>
        <div className="flex sm:grid sm:grid-cols-13 gap-1 min-w-[280px]">
          {multipliers.map((mult, i) => (
            <div
              key={i}
              className="flex-1 sm:text-center py-1 text-xs font-bold font-mono"
              style={{
                color: mult >= 5 ? '#ff3366' : mult >= 2 ? '#ff6b35' : '#ffd93d',
              }}
            >
              {mult}x
            </div>
          ))}
        </div>
      </div>
      
      {/* Bet Amount */}
      <div className="brutal-card">
        <label className="block font-secondary text-sm font-bold uppercase mb-2">
          Bet Amount (cents)
        </label>
        <input
          type="number"
          value={betCents}
          onChange={(e) => setBetCents(Math.max(1, parseInt(e.target.value) || 0))}
          disabled={isDropping}
          className="w-full p-3 bg-input border-2 border-border font-mono"
        />
      </div>
      
      {/* Client Seed */}
      <div className="brutal-card">
        <label className="block font-secondary text-sm font-bold uppercase mb-2">
          Client Seed
        </label>
        <input
          type="text"
          value={clientSeed}
          onChange={(e) => setClientSeed(e.target.value)}
          disabled={isDropping}
          className="w-full p-3 bg-input border-2 border-border font-mono text-sm mb-2"
        />
        <button
          onClick={() => setClientSeed(Math.random().toString(36).substring(2, 15))}
          className="font-secondary text-xs font-bold uppercase flex items-center gap-1 hover:text-primary"
        >
          <RefreshCw size={12} /> Generate random seed
        </button>
      </div>
      
      {/* Drop Button */}
      <button
        onClick={() => onDrop(dropColumn, betCents, clientSeed)}
        disabled={isDropping || !clientSeed}
        className="w-full font-primary brutal-card py-4 text-xl font-black uppercase tracking-wider bg-primary text-primary-foreground hover:translate-x-1 hover:translate-y-1 transition-all disabled:opacity-50"
      >
        {isDropping ? 'Dropping...' : 'Drop Ball'}
      </button>
      
      {/* Keyboard Hints */}
      <div className="text-center text-xs font-mono text-muted-foreground space-y-1 brutal-card">
        <p>← → change column | Space to drop</p>
        <p>Provably fair - Verify every round</p>
      </div>
    </div>
  );
}
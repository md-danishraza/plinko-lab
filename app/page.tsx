// app/page.tsx
'use client';

import { useState } from 'react';
import { PlinkoBoard } from '@/components/game/PlinkoBoard';
import { Controls } from '@/components/game/Controls';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, ShieldCheck } from 'lucide-react';
import { useSound } from '@/hooks/useSound';

interface RoundResult {
  roundId: string;
  binIndex: number;
  payoutMultiplier: number;
  payoutCents: number;
}

export default function GamePage() {
  // Game State
  const [isDropping, setIsDropping] = useState(false);
  const [activeDropColumn, setActiveDropColumn] = useState(6);
  const [currentPath, setCurrentPath] = useState<string[] | null>(null);
  const [finalBin, setFinalBin] = useState<number | null>(null);
  
  // History & Session State
  const [pendingRoundId, setPendingRoundId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [roundHistory, setRoundHistory] = useState<RoundResult[]>([]);
  
  // Audio
  const { isMuted, toggleMute, playPegHit, playWin } = useSound();
  
  const handleDrop = async (dropColumn: number, betCents: number, clientSeed: string) => {
    setIsDropping(true);
    setActiveDropColumn(dropColumn);
    setFinalBin(null);
    setCurrentPath(null);
    
    try {
      // 1. Commit Phase (Create hidden round)
      const commitRes = await fetch('/api/rounds', { method: 'POST' });
      const { roundId } = await commitRes.json();
      setPendingRoundId(roundId);
      
      // 2. Start Phase (Get math outcome)
      const startRes = await fetch(`/api/rounds/${roundId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSeed, betCents, dropColumn }),
      });
      const data = await startRes.json();
      
      // 3. Trigger Board Animation
      setCurrentPath(data.path);
      setFinalBin(data.binIndex);
      
      // Prepare result (but don't show it in UI until animation finishes)
      setLastResult({
        roundId,
        binIndex: data.binIndex,
        payoutMultiplier: data.payoutMultiplier,
        payoutCents: data.payoutCents
      });
      
    } catch (error) {
      console.error('Drop failed:', error);
      setIsDropping(false);
    }
  };

  // Called natively by Framer Motion when the ball physically lands
  const handleAnimationComplete = async (bin: number, mult: number) => {
    playWin(mult);
    setIsDropping(false);
    
    // Update UI History
    if (lastResult) {
      setRoundHistory(prev => [lastResult, ...prev].slice(0, 5));
    }

    // 4. Reveal Phase (Persist server seed to database)
    if (pendingRoundId) {
      try {
        await fetch(`/api/rounds/${pendingRoundId}/reveal`, { method: 'POST' });
      } catch (error) {
        console.error('Reveal failed:', error);
      }
    }
  };
  
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans selection:bg-[#ff6b35] selection:text-white">
      {/* Header */}
      <div className="text-center mb-10 relative">
       
        <motion.h1 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-7xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#ff6b35] to-[#ffd93d]"
        >
          PLINKO LAB
        </motion.h1>
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-center gap-4 mt-3"
        >
          <p className="text-white/50 font-mono text-sm uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck size={16} className="text-[#4ecdc4]" /> Provably-Fair Engine
          </p>
        </motion.div>
      </div>
      
      {/* Game Layout */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Board Area */}
          <div className="flex-1 w-full flex justify-center items-start pt-4 lg:pt-0">
            <PlinkoBoard
              dropColumn={activeDropColumn}
              isDropping={isDropping}
              path={currentPath}
              finalBin={finalBin}
              onRowHit={playPegHit}
              onAnimationComplete={handleAnimationComplete}
            />
          </div>
          
          {/* Sidebar Area */}
          <div className="w-full lg:w-[400px] flex flex-col gap-6">
            <Controls 
              onDrop={handleDrop} 
              isDropping={isDropping}
              isMuted={isMuted}
              toggleMute={toggleMute}
            />
            
            {/* Last Result UI (Revealed ONLY after animation finishes) */}
            {lastResult && !isDropping && (
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-[#1a1a1a] border-l-4 border-[#ff6b35] p-5 rounded-r-xl shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Trophy size={24} className="text-[#ffd93d]" />
                    <span className="font-bold uppercase text-sm tracking-wider text-white/70">Payout</span>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black text-white">
                      {lastResult.payoutMultiplier}x
                    </div>
                    <div className="text-sm font-mono text-[#4ecdc4]">
                      +{lastResult.payoutCents}¢
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs font-mono text-white/40">
                  <span>ID: {lastResult.roundId.slice(0, 8)}...</span>
                  <a 
                    href="/verify" 
                    target="_blank"
                    className="text-[#4ecdc4] hover:text-white transition-colors underline decoration-white/20"
                  >
                    Verify Round
                  </a>
                </div>
              </motion.div>
            )}
            
            {/* Session History Log */}
            {roundHistory.length > 0 && (
              <div className="bg-[#1a1a1a] p-5 rounded-xl border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={16} className="text-[#ff6b35]" />
                  <h3 className="font-bold uppercase text-sm tracking-widest text-white/70">Session Log</h3>
                </div>
                <div className="space-y-3">
                  {roundHistory.map((result, i) => (
                    <div key={i} className="flex justify-between items-center font-mono text-sm border-b border-white/5 pb-2 last:border-0 last:pb-0">
                      <span className="text-white/40">#{result.roundId.slice(0, 6)}</span>
                      <span className="text-white font-bold">{result.payoutMultiplier}x</span>
                      <span className="text-[#4ecdc4]">+{result.payoutCents}¢</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="text-center mt-16 pt-8 border-t border-white/10 pb-8">
        <p className="text-xs font-mono text-white/30 tracking-widest">
          © 2026 PLINKO LAB • MX-BRUTALIST EDITION
        </p>
      </footer>
    </main>
  );
}
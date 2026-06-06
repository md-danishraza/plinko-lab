// app/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { PlinkoBoard } from '@/components/game/PlinkoBoard';
import { Controls } from '@/components/game/Controls';

import { motion } from 'framer-motion';
import { Trophy, TrendingUp, ShieldCheck } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import { EasterEggsInfo } from '@/components/game/EasterEggsInfo';

interface RoundResult {
  roundId: string;
  binIndex: number;
  payoutMultiplier: number;
  payoutCents: number;
  serverSeed?: string; // Added to store the revealed seed
}

export default function GamePage() {
  // Active Round State (Pre-fetched)
  const [activeRoundId, setActiveRoundId] = useState<string | null>(null);
  const [activeCommitHex, setActiveCommitHex] = useState<string | null>(null);
  const isInitialized = useRef(false);

  // Game State
  const [isDropping, setIsDropping] = useState(false);
  const [activeDropColumn, setActiveDropColumn] = useState(6);
  const [currentPath, setCurrentPath] = useState<string[] | null>(null);
  const [finalBin, setFinalBin] = useState<number | null>(null);
  
  // History & Session State
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [roundHistory, setRoundHistory] = useState<RoundResult[]>([]);
  
  // Easter Egg States
  const [isTilt, setIsTilt] = useState(false);
  const [centerStreak, setCenterStreak] = useState(0);
  
  // Audio
  const { isMuted, toggleMute, playPegHit, playWin } = useSound();

  // Fetches a brand new COMMIT from the server
  const prepNewRound = async () => {
    try {
      const res = await fetch('/api/rounds', { method: 'POST' });
      const data = await res.json();
      setActiveRoundId(data.roundId);
      setActiveCommitHex(data.commitHex);
    } catch (error) {
      console.error('Failed to prep new round:', error);
    }
  };

  // INITIAL LOAD: Get the first round
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      prepNewRound();
    }
  }, []);

  // TILT Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return; 
      if (e.key.toLowerCase() === 't') {
        setIsTilt(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  const handleDrop = async (dropColumn: number, betCents: number, clientSeed: string) => {
    if (!activeRoundId) return; // Guard: Wait for commit
    
    setIsDropping(true);
    setActiveDropColumn(dropColumn);
    setFinalBin(null);
    setCurrentPath(null);
    
    try {
      // Skip commit (already done), jump straight to START
      const startRes = await fetch(`/api/rounds/${activeRoundId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSeed, betCents, dropColumn }),
      });
      const data = await startRes.json();
      
      setCurrentPath(data.path);
      setFinalBin(data.binIndex);
      
      // Store result internally (revealed to user after animation)
      setLastResult({
        roundId: activeRoundId,
        binIndex: data.binIndex,
        payoutMultiplier: data.payoutMultiplier,
        payoutCents: data.payoutCents
      });
      
    } catch (error) {
      console.error('Drop failed:', error);
      setIsDropping(false);
    }
  };

  const handleAnimationComplete = async (bin: number, mult: number) => {
    playWin(mult);
    setIsDropping(false);
    
    if (bin === 6) setCenterStreak(prev => prev + 1);
    else setCenterStreak(0);
    
    if (!activeRoundId || !lastResult) return;

    try {
      // 1. REVEAL the server seed
      const revealRes = await fetch(`/api/rounds/${activeRoundId}/reveal`, { method: 'POST' });
      const { serverSeed } = await revealRes.json();
      
      // 2. Update UI History with the revealed seed
      const completedRound = { ...lastResult, serverSeed };
      setRoundHistory(prev => [completedRound, ...prev].slice(0, 5));
      setLastResult(completedRound);
      
      // 3. PREP the next round instantly in the background
      setActiveRoundId(null);
      setActiveCommitHex(null);
      await prepNewRound();
      
    } catch (error) {
      console.error('Reveal failed:', error);
    }
  };
  

  // Inside the GamePage component (around line ~20-30), add:
const [isSecretTheme, setIsSecretTheme] = useState(false);
const keyBuffer = useRef<string[]>([]);

// Add this useEffect inside GamePage component (around line ~60-70, after other useEffects)
useEffect(() => {
  const handleSecret = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    
    keyBuffer.current.push(e.key.toLowerCase());
    if (keyBuffer.current.length > 11) keyBuffer.current.shift();
    
    const typed = keyBuffer.current.join('');
    if (typed.includes('opensesame')) {
      setIsSecretTheme(prev => !prev);
      keyBuffer.current = [];
      
      const flash = document.createElement('div');
      flash.style.position = 'fixed';
      flash.style.inset = '0';
      flash.style.backgroundColor = '#ff6b35';
      flash.style.opacity = '0.3';
      flash.style.zIndex = '9999';
      flash.style.pointerEvents = 'none';
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 500);
    }
  };
  
  window.addEventListener('keydown', handleSecret);
  return () => window.removeEventListener('keydown', handleSecret);
}, []);
  return (
    <main 
    className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans selection:bg-[#ff6b35] selection:text-white transition-all duration-500"
    style={{ 
      ...(isTilt ? { transform: 'rotate(3deg)', filter: 'hue-rotate(10deg) contrast(1.2)' } : {}),
      ...(isSecretTheme ? { filter: 'sepia(0.5) hue-rotate(-20deg)' } : {})
    }}
    >
      {/* Header section remains identical */}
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
      
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 w-full flex justify-center items-start pt-4 lg:pt-0">
            <PlinkoBoard
              dropColumn={activeDropColumn}
              isDropping={isDropping}
              path={currentPath}
              finalBin={finalBin}
              onRowHit={playPegHit}
              onAnimationComplete={handleAnimationComplete}
              isGoldenBall={centerStreak >= 3}
            />
          </div>
          
          <div className="w-full lg:w-[400px] flex flex-col gap-6">
            <Controls 
              onDrop={handleDrop} 
              isDropping={isDropping}
              isMuted={isMuted}
              toggleMute={toggleMute}
              activeCommitHex={activeCommitHex} // PASSING THE HASH DOWN
            />
            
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
      <EasterEggsInfo />
    </main>
  );
}
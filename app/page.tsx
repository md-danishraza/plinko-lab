// app/page.tsx
'use client';

import { useState } from 'react';
import { PlinkoBoard } from '@/components/game/PlinkoBoard';
import { Controls } from '@/components/game/Controls';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp } from 'lucide-react';
import { useSound } from '@/hooks/useSound';

interface RoundResult {
  binIndex: number;
  payoutMultiplier: number;
  payoutCents: number;
}

export default function GamePage() {
  const [isDropping, setIsDropping] = useState(false);
  const [currentPath, setCurrentPath] = useState<string[] | null>(null);
  const [finalBin, setFinalBin] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [roundHistory, setRoundHistory] = useState<RoundResult[]>([]);
  
  const { playPegHit } = useSound();
  
  const handleDrop = async (dropColumn: number, betCents: number, clientSeed: string) => {
    setIsDropping(true);
    setFinalBin(null);
    
    try {
      const commitRes = await fetch('/api/rounds', { method: 'POST' });
      const { roundId } = await commitRes.json();
      
      const startRes = await fetch(`/api/rounds/${roundId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSeed, betCents, dropColumn }),
      });
      const { path, binIndex, payoutMultiplier, payoutCents } = await startRes.json();
      
      setCurrentPath(path);
      setFinalBin(binIndex);
      
      const result = { binIndex, payoutMultiplier, payoutCents };
      setLastResult(result);
      setRoundHistory(prev => [result, ...prev].slice(0, 5));
      
      setTimeout(async () => {
        await fetch(`/api/rounds/${roundId}/reveal`, { method: 'POST' });
      }, 2000);
      
    } catch (error) {
      console.error('Drop failed:', error);
    } finally {
      setTimeout(() => setIsDropping(false), 2000);
    }
  };
  
  return (
    <main className="min-h-screen bg-background p-6">
      <ThemeToggle />
      
      {/* Header */}
      <div className="text-center mb-8">
        <motion.h1 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-7xl font-primary font-black uppercase tracking-tighter bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
        >
          PLINKO LAB
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-muted-foreground font-mono mt-2"
        >
          PROVABLY-FAIR • DETERMINISTIC • VERIFIABLE
        </motion.p>
      </div>
      
      {/* Game Layout */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Board */}
          <div className="flex-1 w-full flex justify-center">
            <PlinkoBoard
              dropColumn={6}
              isDropping={isDropping}
              path={currentPath}
              finalBin={finalBin}
              onRowHit={() => playPegHit()}
              onAnimationComplete={(bin, mult) => {
                console.log(`Landed in bin ${bin} with ${mult}x`);
              }}
            />
          </div>
          
          {/* Sidebar */}
          <div className="w-full lg:w-96 space-y-6">
            <Controls onDrop={handleDrop} isDropping={isDropping} />
            
            {/* Last Result */}
            {lastResult && (
              <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="brutal-card border-l-8 border-primary"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy size={20} className="text-primary" />
                    <span className="font-secondary font-bold uppercase text-sm">Last Result</span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-primary font-black text-primary">
                      {lastResult.payoutMultiplier}x
                    </div>
                    <div className="text-sm font-mono text-muted-foreground">
                      +{lastResult.payoutCents}¢
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* History */}
            {roundHistory.length > 0 && (
              <div className="brutal-card">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={16} />
                  <h3 className="font-secondary font-bold uppercase text-sm">Recent Rounds</h3>
                </div>
                <div className="space-y-2">
                  {roundHistory.map((result, i) => (
                    <div key={i} className="flex justify-between items-center font-mono text-sm border-b border-border pb-2">
                      <span className="text-muted-foreground">Round #{roundHistory.length - i}</span>
                      <span className="text-primary font-bold">{result.payoutMultiplier}x</span>
                      <span className="text-green-500">+{result.payoutCents}¢</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="text-center mt-12 pt-6 border-t border-border">
        <p className="text-xs font-mono text-muted-foreground">
          © 2024 PLINKO LAB • MX-BRUTALIST EDITION
        </p>
      </footer>
    </main>
  );
}
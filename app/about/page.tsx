// app/about/page.tsx
'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Cpu, Lock,  } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white mb-8 transition-colors">
          <ArrowLeft size={16} />
          Back to Game
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-5xl md:text-6xl font-black uppercase tracking-tighter bg-gradient-to-r from-[#ff6b35] to-[#ffd93d] bg-clip-text text-transparent"
          >
            ABOUT PLINKO LAB
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-white/50 font-mono text-sm mt-3"
          >
            Provably-Fair Gaming • Built on Trust
          </motion.p>
        </div>

        {/* Content */}
        <div className="space-y-8">
          {/* What is Plinko Lab */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-[#1a1a1a] p-6 rounded-xl border border-white/10"
          >
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <div className="w-1 h-6 bg-[#ff6b35] rounded-full"></div>
              What is Plinko Lab?
            </h2>
            <p className="text-white/60 leading-relaxed">
              Plinko Lab is a provably-fair implementation of the classic Plinko game. 
              Every drop is mathematically verifiable, ensuring that neither the server 
              nor the player can manipulate the outcome. The game uses cryptographic 
              hashing and deterministic random number generation to guarantee fairness.
            </p>
          </motion.div>

          {/* How It Works */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-[#1a1a1a] p-6 rounded-xl border border-white/10"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-[#4ecdc4] rounded-full"></div>
              How Provably-Fair Works
            </h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-[#ff6b35]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#ff6b35] font-bold text-sm">1</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-white/80">COMMIT</h3>
                  <p className="text-sm text-white/50">Server generates a hidden seed and sends only its hash (commitHex) to the client.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-[#4ecdc4]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#4ecdc4] font-bold text-sm">2</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-white/80">START</h3>
                  <p className="text-sm text-white/50">Client provides their own seed. The combined seed determines the outcome deterministically.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-[#ffd93d]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#ffd93d] font-bold text-sm">3</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-white/80">REVEAL</h3>
                  <p className="text-sm text-white/50">After the round, server reveals the original seed. Anyone can verify the hash matches.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-[#ff6b35]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-[#ff6b35] font-bold text-sm">4</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-white/80">VERIFY</h3>
                  <p className="text-sm text-white/50">Use the Verifier page to recompute the outcome and confirm it matches the recorded result.</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Tech Specs */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid md:grid-cols-2 gap-4"
          >
            <div className="bg-[#1a1a1a] p-5 rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-3">
                <Lock size={16} className="text-[#4ecdc4]" />
                <h3 className="font-bold text-sm uppercase tracking-wider">Cryptography</h3>
              </div>
              <ul className="space-y-2 text-sm text-white/50">
                <li>• SHA256 for commit hashing</li>
                <li>• xorshift32 deterministic PRNG</li>
                <li>• Combined seed from server + client + nonce</li>
                <li>• 64-character hex outputs</li>
              </ul>
            </div>
            <div className="bg-[#1a1a1a] p-5 rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-3">
                <Cpu size={16} className="text-[#ff6b35]" />
                <h3 className="font-bold text-sm uppercase tracking-wider">Game Engine</h3>
              </div>
              <ul className="space-y-2 text-sm text-white/50">
                <li>• 12 rows with triangular peg layout</li>
                <li>• 13 payout bins (0-12)</li>
                <li>• Symmetric payout multipliers</li>
                <li>• Deterministic path simulation</li>
              </ul>
            </div>
          </motion.div>

          {/* Easter Eggs */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-[#1a1a1a] p-6 rounded-xl border border-white/10"
          >
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <div className="w-1 h-6 bg-[#ffd93d] rounded-full"></div>
              Easter Eggs
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <kbd className="px-2 py-1 bg-black rounded text-[#ff6b35] font-mono text-xs font-bold">T</kbd>
                <span className="text-sm text-white/50 ml-2">TILT Mode — Arcade tilt effect</span>
              </div>
              <div>
                <div className="w-4 h-3 bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full inline-block shadow-[0_0_8px_gold]"></div>
                <span className="text-sm text-white/50 ml-2">Golden Ball — 3 center drops in a row</span>
              </div>
              <div>
                <span className="text-sm text-white/50">Type <span className="text-[#ff6b35] font-mono">opensesame</span> — Secret dungeon theme</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer Note */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center">
          <p className="text-xs font-mono text-white/30">
            Built with ❤️ for Daphnis Labs • Full-Stack Developer Intern Assignment
          </p>
        </div>
      </div>
    </main>
  );
}
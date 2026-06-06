// components/ui/Footer.tsx
'use client';

import Link from 'next/link';
import { ShieldCheck, Sparkles, ExternalLink } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0a0a0a] border-t border-white/10 mt-auto selection:bg-[#ff6b35] selection:text-white">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-gradient-to-br from-[#ff6b35] to-[#ffd93d] rounded-sm rotate-45 shadow-[0_0_10px_rgba(255,107,53,0.3)]"></div>
              <span className="font-black text-xl tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#ff6b35] to-[#ffd93d]">
                PLINKO LAB
              </span>
            </div>
            <p className="text-xs text-white/40 font-mono leading-relaxed pr-4">
              Provably-fair Plinko game with deterministic outcomes and complete verifiability.
            </p>
            <div className="flex gap-4 pt-2">
              <a 
                href="https://github.com/md-danishraza/plinko-lab" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/30 hover:text-[#ff6b35] transition-colors flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider"
              >
                {/* <Github size={16} /> */}
                
                Source
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white/50">Terminal Ops</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-xs text-white/40 hover:text-[#4ecdc4] transition-colors font-mono flex items-center gap-2 before:content-['>'] before:text-[#4ecdc4]/0 hover:before:text-[#4ecdc4]">
                  Game Engine
                </Link>
              </li>
              <li>
                <Link href="/verify" className="text-xs text-white/40 hover:text-[#4ecdc4] transition-colors font-mono flex items-center gap-2 before:content-['>'] before:text-[#4ecdc4]/0 hover:before:text-[#4ecdc4]">
                  Math Verifier
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-xs text-white/40 hover:text-[#4ecdc4] transition-colors font-mono flex items-center gap-2 before:content-['>'] before:text-[#4ecdc4]/0 hover:before:text-[#4ecdc4]">
                  About Spec
                </Link>
              </li>
            </ul>
          </div>

          {/* Fairness */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white/50">Cryptography</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 group">
                <ShieldCheck size={14} className="text-[#4ecdc4] group-hover:scale-110 transition-transform" />
                <span className="text-xs text-white/40 group-hover:text-white/70 transition-colors font-mono">SHA256 Commit-Reveal</span>
              </li>
              <li className="flex items-center gap-3 group">
                <Sparkles size={14} className="text-[#ffd93d] group-hover:scale-110 transition-transform" />
                <span className="text-xs text-white/40 group-hover:text-white/70 transition-colors font-mono">XorShift32 PRNG</span>
              </li>
              <li className="flex items-center gap-3 group">
                <ExternalLink size={14} className="text-[#ff6b35] group-hover:scale-110 transition-transform" />
                <span className="text-xs text-white/40 group-hover:text-white/70 transition-colors font-mono">100% Deterministic</span>
              </li>
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white/50">Infrastructure</h4>
            <ul className="space-y-3">
              <li className="text-xs text-white/40 font-mono flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                Next.js 16 + TS
              </li>
              <li className="text-xs text-white/40 font-mono flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                Supabase Postgres
              </li>
              <li className="text-xs text-white/40 font-mono flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                Framer Motion
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] font-mono text-white/60 tracking-widest">
            © {currentYear} PLINKO LAB • MD. DANISH RAZA
          </p>
          <div className="flex gap-6">
            <Link href="/about" className="text-[10px] font-mono uppercase tracking-widest text-white/30 hover:text-white/70 transition-colors">
              About
            </Link>
            <Link href="/verify" className="text-[10px] font-mono uppercase tracking-widest text-white/30 hover:text-white/70 transition-colors">
              Verify
            </Link>
            <a 
              href="https://github.com/md-danishraza/plinko-lab"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-mono uppercase tracking-widest text-white/30 hover:text-white/70 transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
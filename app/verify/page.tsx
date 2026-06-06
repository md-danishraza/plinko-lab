// app/verify/page.tsx
'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Copy, Check, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

interface VerifyResult {
  commitHex: string;
  combinedSeed: string;
  pegMapHash: string;
  binIndex: number;
  path: string[];
  prngFirstValues: number[];
  matchesStoredRound?: boolean;
}

// Inner component that safely uses useSearchParams
function VerifyForm() {
    const searchParams = useSearchParams();
    const urlRoundId = searchParams.get('roundId');
    const urlServerSeed = searchParams.get('serverSeed');
    const urlClientSeed = searchParams.get('clientSeed');
    const urlNonce = searchParams.get('nonce');
    const urlDropColumn = searchParams.get('dropColumn');
  
    const [serverSeed, setServerSeed] = useState('');
    const [clientSeed, setClientSeed] = useState('');
    const [nonce, setNonce] = useState('');
    const [dropColumn, setDropColumn] = useState('6');
    const [roundId, setRoundId] = useState('');
    const [result, setResult] = useState<VerifyResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);
  
    // Populate form from URL parameters on load
    useEffect(() => {
      if (urlServerSeed && urlClientSeed && urlNonce && urlDropColumn) {
        setServerSeed(urlServerSeed);
        setClientSeed(urlClientSeed);
        setNonce(urlNonce);
        setDropColumn(urlDropColumn);
        if (urlRoundId) setRoundId(urlRoundId);
        
        // Auto-verify if all data is present
        setTimeout(() => {
          autoVerify(urlServerSeed, urlClientSeed, urlNonce, urlDropColumn, urlRoundId || '');
        }, 100);
      } else if (urlRoundId) {
        setRoundId(urlRoundId);
        autoFetchAndVerify(urlRoundId);
      }
    }, [urlRoundId, urlServerSeed, urlClientSeed, urlNonce, urlDropColumn]);
  
    const autoVerify = async (sSeed: string, cSeed: string, n: string, dCol: string, rId: string) => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          serverSeed: sSeed,
          clientSeed: cSeed,
          nonce: n,
          dropColumn: dCol,
        });
  
        const res = await fetch(`/api/verify?${params}`);
        const data = await res.json();
  
        if (!res.ok) throw new Error(data.error || 'Verification failed');
  
        if (rId) {
          const roundRes = await fetch(`/api/rounds/${rId}`);
          if (roundRes.ok) {
            const roundData = await roundRes.json();
            const matchesCommit = data.commitHex === roundData.commitHex;
            const matchesPegMap = data.pegMapHash === roundData.pegMapHash;
            const matchesBin = data.binIndex === roundData.binIndex;
            data.matchesStoredRound = matchesCommit && matchesPegMap && matchesBin;
          }
        }
  
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Verification failed');
      } finally {
        setIsLoading(false);
      }
    };
  
    const autoFetchAndVerify = async (id: string) => {
      setIsLoading(true);
      try {
        const roundRes = await fetch(`/api/rounds/${id}`);
        if (!roundRes.ok) throw new Error('Could not find that Round ID');
        const roundData = await roundRes.json();
  
        if (!roundData.serverSeed) {
          throw new Error('This round has not revealed its Server Seed yet!');
        }
  
        setServerSeed(roundData.serverSeed);
        setClientSeed(roundData.clientSeed);
        setNonce(roundData.nonce);
        setDropColumn(String(roundData.dropColumn));
  
        const params = new URLSearchParams({
          serverSeed: roundData.serverSeed,
          clientSeed: roundData.clientSeed,
          nonce: roundData.nonce,
          dropColumn: String(roundData.dropColumn),
        });
  
        const verifyRes = await fetch(`/api/verify?${params}`);
        const data = await verifyRes.json();
  
        if (!verifyRes.ok) throw new Error(data.error || 'Verification failed');
  
        const matchesCommit = data.commitHex === roundData.commitHex;
        const matchesPegMap = data.pegMapHash === roundData.pegMapHash;
        const matchesBin = data.binIndex === roundData.binIndex;
        
        data.matchesStoredRound = matchesCommit && matchesPegMap && matchesBin;
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Verification failed');
      } finally {
        setIsLoading(false);
      }
    };
  
    const handleVerify = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError(null);
      setResult(null);
  
      try {
        const params = new URLSearchParams({
          serverSeed,
          clientSeed,
          nonce,
          dropColumn: String(dropColumn),
        });
  
        const res = await fetch(`/api/verify?${params}`);
        const data = await res.json();
  
        if (!res.ok) throw new Error(data.error || 'Verification failed');
  
        if (roundId) {
          const roundRes = await fetch(`/api/rounds/${roundId}`);
          if (roundRes.ok) {
            const roundData = await roundRes.json();
            const matchesCommit = data.commitHex === roundData.commitHex;
            const matchesPegMap = data.pegMapHash === roundData.pegMapHash;
            const matchesBin = data.binIndex === roundData.binIndex;
            data.matchesStoredRound = matchesCommit && matchesPegMap && matchesBin;
          }
        }
  
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Verification failed');
      } finally {
        setIsLoading(false);
      }
    };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const PathReplay = ({ path, binIndex }: { path: string[]; binIndex: number }) => {
    const rows = 12;
    const maxWidth = 400;
    const stepWidth = maxWidth / (rows + 1);
    
    return (
      <div className="mt-6 p-4 bg-black/50 rounded-lg">
        <h4 className="text-sm font-bold uppercase mb-3 text-white/70">Path Visual Replay</h4>
        <div className="relative h-64 bg-[#0a0a0a] rounded border border-white/10 overflow-hidden">
          {Array.from({ length: rows }).map((_, row) => {
            const pegsInRow = row + 1;
            const rowStartX = (maxWidth / 2) - ((pegsInRow - 1) * (stepWidth / 2));
            return Array.from({ length: pegsInRow }).map((_, peg) => (
              <div
                key={`${row}-${peg}`}
                className="absolute w-2 h-2 bg-gray-600 rounded-full"
                style={{ left: rowStartX + (peg * stepWidth), top: 20 + row * 35 }}
              />
            ));
          })}
          
          {path && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {(() => {
                let currentX = maxWidth / 2;
                let currentY = 20;
                const points = [`${currentX},${currentY}`];
                
                path.forEach((direction) => {
                  currentX += direction === 'R' ? stepWidth / 2 : -stepWidth / 2;
                  currentY += 35;
                  points.push(`${currentX},${currentY}`);
                });
                
                return (
                  <polyline
                    points={points.join(' ')}
                    fill="none"
                    stroke="#ff6b35"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    className="opacity-70"
                  />
                );
              })()}
            </svg>
          )}
          
          <div
            className="absolute bottom-2 w-8 h-8 bg-[#ff6b35] rounded-full flex items-center justify-center text-xs font-bold"
            style={{ left: (binIndex * (maxWidth / 13)) + (maxWidth / 13 / 2) - 16 }}
          >
            {binIndex}
          </div>
        </div>
        <div className="mt-2 text-center text-xs text-white/50">
          Path: {path?.join(' → ') || 'N/A'} | Final Bin: {binIndex}
        </div>
      </div>
    );
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Form */}
      <div className="bg-[#1a1a1a] p-6 rounded-xl border border-white/10">
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/50 mb-1">
              Round ID (Optional)
            </label>
            <input
              type="text"
              value={roundId}
              onChange={(e) => setRoundId(e.target.value)}
              placeholder="clx123..."
              className="w-full bg-black border border-white/10 rounded p-3 text-white font-mono text-sm focus:border-[#4ecdc4] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/50 mb-1">
              Server Seed *
            </label>
            <input
              type="text"
              value={serverSeed}
              onChange={(e) => setServerSeed(e.target.value)}
              required
              className="w-full bg-black border border-white/10 rounded p-3 text-white font-mono text-sm focus:border-[#4ecdc4] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/50 mb-1">
              Client Seed *
            </label>
            <input
              type="text"
              value={clientSeed}
              onChange={(e) => setClientSeed(e.target.value)}
              required
              className="w-full bg-black border border-white/10 rounded p-3 text-white font-mono text-sm focus:border-[#4ecdc4] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/50 mb-1">
              Nonce *
            </label>
            <input
              type="text"
              value={nonce}
              onChange={(e) => setNonce(e.target.value)}
              required
              className="w-full bg-black border border-white/10 rounded p-3 text-white font-mono text-sm focus:border-[#4ecdc4] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/50 mb-1">
              Drop Column *
            </label>
            <select
              value={dropColumn}
              onChange={(e) => setDropColumn(e.target.value)}
              className="w-full bg-black border border-white/10 rounded p-3 text-white font-mono text-sm focus:border-[#4ecdc4] outline-none transition-colors"
            >
              {Array.from({ length: 13 }, (_, i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#ff6b35] hover:bg-[#ff6b35]/80 rounded font-bold uppercase tracking-wider transition-all disabled:opacity-50 text-white"
          >
            {isLoading ? 'Verifying...' : 'Verify Round'}
          </button>
        </form>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {result.matchesStoredRound !== undefined && (
              <div className={`p-4 rounded-xl border ${
                result.matchesStoredRound 
                  ? 'bg-green-500/10 border-green-500/50 text-green-400'
                  : 'bg-red-500/10 border-red-500/50 text-red-400'
              }`}>
                {result.matchesStoredRound ? (
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={20} />
                    <span className="font-bold">✓ Round Verified — Fair!</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-bold">✗ Round Verification Failed</span>
                  </div>
                )}
              </div>
            )}

            <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3">Computed Hashes</h3>
              <div className="space-y-3">
                {[
                  { label: 'Commit Hex', value: result.commitHex, field: 'commit' },
                  { label: 'Combined Seed', value: result.combinedSeed, field: 'combined' },
                  { label: 'Peg Map Hash', value: result.pegMapHash, field: 'pegmap' },
                ].map((item) => (
                  <div key={item.field}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-white/50">{item.label}</span>
                      <button
                        onClick={() => copyToClipboard(item.value, item.field)}
                        className="text-white/30 hover:text-white/60 transition"
                      >
                        {copiedField === item.field ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </div>
                    <code className="text-[11px] font-mono text-[#4ecdc4] break-all bg-black/50 p-2 rounded block">
                      {item.value}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/10">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-white/50">Final Bin</span>
                <span className="text-3xl font-black text-[#ff6b35]">{result.binIndex}</span>
              </div>
            </div>

            <PathReplay path={result.path} binIndex={result.binIndex} />

            <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-2">First PRNG Values</h3>
              <div className="grid grid-cols-5 gap-2">
                {result.prngFirstValues?.map((val, i) => (
                  <div key={i} className="text-center">
                    <div className="text-[10px] text-white/30">R{i}</div>
                    <div className="text-xs font-mono text-white">{val.toFixed(6)}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Main page export wraps the form in a Suspense boundary
export default function VerifyPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white mb-6 transition-colors">
          <ArrowLeft size={16} />
          Back to Game
        </Link>
        
        <div className="text-center mb-10">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-black uppercase tracking-tighter bg-gradient-to-r from-[#4ecdc4] to-[#ff6b35] bg-clip-text text-transparent"
          >
            VERIFIER
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-white/50 font-mono text-sm mt-2 flex items-center justify-center gap-2"
          >
            <ShieldCheck size={16} className="text-[#4ecdc4]" />
            Provably Fair — Verify any round
          </motion.p>
        </div>

        <Suspense fallback={<div className="text-center text-white/50">Loading verifier...</div>}>
          <VerifyForm />
        </Suspense>
      </div>
    </main>
  );
}
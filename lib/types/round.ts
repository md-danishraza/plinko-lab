// lib/types/round.ts

export type PathDecision = "L" | "R";

export interface PegMap {
  rows: number;
  pegs: number[][]; // leftBias values per peg
}

export interface RoundState {
  id: string;
  status: "CREATED" | "STARTED" | "REVEALED" | "CANCELLED";
  commitHex: string;
  nonce: string;
}

export interface RoundStartParams {
  clientSeed: string;
  betCents: number;
  dropColumn: number; // 0-12
}

export interface RoundResult {
  roundId: string;
  pegMapHash: string;
  path: PathDecision[];
  binIndex: number;
  payoutMultiplier: number;
  payoutCents: number;
}

export interface RevealResult {
  serverSeed: string;
}

export interface VerifyParams {
  serverSeed: string;
  clientSeed: string;
  nonce: string;
  dropColumn: number;
  rows?: number; // default 12
}

export interface VerifyResult {
  commitHex: string;
  combinedSeed: string;
  pegMapHash: string;
  binIndex: number;
  path: PathDecision[];
  matchesStoredRound?: boolean;
}

// Payout configuration (symmetric Plinko)
export const PAYOUT_MULTIPLIERS: Record<number, number> = {
  0: 5.6, // far left edge
  1: 2.8,
  2: 1.6,
  3: 1.2,
  4: 1.0,
  5: 0.8,
  6: 0.5, // center
  7: 0.8,
  8: 1.0,
  9: 1.2,
  10: 1.6,
  11: 2.8,
  12: 5.6, // far right edge
};

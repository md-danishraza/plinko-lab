// lib/fairness/commitReveal.ts

import { sha256, computeCombinedSeed } from "../engine/hash";
import { createPRNG } from "../engine/prng";
import { generatePegMap } from "../engine/pegMap";
import { PathDecision, simulatePath } from "../engine/pathFinder";
import type { PegMap } from "../engine/pegMap";

export interface RoundConfig {
  rows: number;
  serverSeed: string;
  clientSeed: string;
  nonce: string;
  dropColumn: number;
}

export interface RoundSimulationResult {
  // Inputs
  serverSeed: string;
  clientSeed: string;
  nonce: string;
  dropColumn: number;

  // Derived
  commitHex: string;
  combinedSeed: string;

  // Game data
  pegMap: PegMap;
  pegMapHash: string;
  path: PathDecision[];
  finalBin: number;

  // Verification
  prngFirstValues: number[]; // First 5 PRNG values for debugging
}

/**
 * Simulate a complete Plinko round deterministically
 *
 * This is the CORE function that makes the game provably-fair.
 * Given the same inputs, it will ALWAYS produce the same outputs.
 *
 * Flow:
 * 1. Compute commit hash from serverSeed + nonce
 * 2. Compute combined seed from all three seeds
 * 3. Seed PRNG from combined seed's first 4 bytes
 * 4. Generate peg map using PRNG
 * 5. Simulate ball path using PRNG (continuing from peg generation)
 * 6. Return all results for verification
 */
export async function simulateRound(
  config: RoundConfig
): Promise<RoundSimulationResult> {
  const { rows, serverSeed, clientSeed, nonce, dropColumn } = config;

  // Step 1: Compute commit hash (what we show before revealing serverSeed)
  const commitHex = await sha256(`${serverSeed}:${nonce}`);

  // Step 2: Compute combined seed (master seed for all randomness)
  const combinedSeed = await computeCombinedSeed(serverSeed, clientSeed, nonce);

  // Step 3: Create PRNG from combined seed's first 4 bytes (8 hex chars)
  const seedHex = combinedSeed.slice(0, 8);
  const prng = createPRNG(seedHex);

  // Store first few PRNG values for debugging/verification
  const prngFirstValues: number[] = [];
  for (let i = 0; i < 5; i++) {
    prngFirstValues.push(prng.next());
  }

  // Step 4: Generate peg map
  // Note: PRNG continues from where we left off
  const pegMap = generatePegMap(prng, rows);

  // Step 5: Hash the peg map for verification
  const pegMapJson = JSON.stringify({
    rows: pegMap.rows,
    biases: pegMap.biases,
  });
  const pegMapHash = await sha256(pegMapJson);

  // Step 6: Simulate the ball path
  // PRNG continues from peg map generation
  const pathResult = simulatePath(prng, pegMap, dropColumn, rows);

  return {
    // Inputs
    serverSeed,
    clientSeed,
    nonce,
    dropColumn,

    // Derived
    commitHex,
    combinedSeed,

    // Game data
    pegMap,
    pegMapHash,
    path: pathResult.decisions,
    finalBin: pathResult.finalBin,

    // Debug info
    prngFirstValues,
  };
}

/**
 * Verify a round after serverSeed is revealed
 *
 * This allows anyone to verify that the round was fair by:
 * 1. Recomputing commit hash from revealed serverSeed + nonce
 * 2. Recomputing combined seed
 * 3. Re-running the simulation
 * 4. Comparing results with stored round data
 */
export async function verifyRound(
  serverSeed: string,
  clientSeed: string,
  nonce: string,
  dropColumn: number,
  expectedCommitHex: string,
  expectedPegMapHash: string,
  expectedFinalBin: number,
  rows: number = 12
): Promise<{
  isValid: boolean;
  computedCommitHex: string;
  computedPegMapHash: string;
  computedFinalBin: number;
  details: string[];
}> {
  const details: string[] = [];

  // Step 1: Verify commit
  const computedCommitHex = await sha256(`${serverSeed}:${nonce}`);
  const commitValid = computedCommitHex === expectedCommitHex;
  details.push(
    `Commit hash: ${
      commitValid ? "✓" : "✗"
    } (expected ${expectedCommitHex.slice(
      0,
      16
    )}..., got ${computedCommitHex.slice(0, 16)}...)`
  );

  // Step 2: Re-run simulation
  const simulation = await simulateRound({
    rows,
    serverSeed,
    clientSeed,
    nonce,
    dropColumn,
  });

  // Step 3: Verify peg map hash
  const pegMapValid = simulation.pegMapHash === expectedPegMapHash;
  details.push(`Peg map hash: ${pegMapValid ? "✓" : "✗"}`);

  // Step 4: Verify final bin
  const binValid = simulation.finalBin === expectedFinalBin;
  details.push(
    `Final bin: ${binValid ? "✓" : "✗"} (expected ${expectedFinalBin}, got ${
      simulation.finalBin
    })`
  );

  const isValid = commitValid && pegMapValid && binValid;

  return {
    isValid,
    computedCommitHex,
    computedPegMapHash: simulation.pegMapHash,
    computedFinalBin: simulation.finalBin,
    details,
  };
}

/**
 * Generate a cryptographically random server seed
 * 32 bytes = 64 hex characters
 */
export function generateServerSeed(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Generate a random nonce
 * Using timestamp + random for uniqueness
 */
export function generateNonce(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * Generate a random client seed (if user doesn't provide one)
 */
export function generateClientSeed(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

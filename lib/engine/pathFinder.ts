// lib/engine/pathfinder.ts

import type { PRNG } from "./prng";
import type { PegMap } from "./pegMap";
import { getDropAdjustment } from "./pegMap";

export type PathDecision = "L" | "R";

export interface PathResult {
  decisions: PathDecision[]; // Array of L/R for each row
  finalBin: number; // 0 to rows
}

/**
 * Simulate the ball's path through the Plinko board
 *
 * Algorithm explained:
 *
 * The ball starts at the top, centered on the chosen drop column.
 * At each row, it hits a peg. Which peg depends on how many times
 * it has gone Right before.
 *
 * Peg Index = min(rightMoves, currentRow)
 *
 * Why min()?
 * - If ball always goes Left, rightMoves stays 0, always hits leftmost peg
 * - If ball goes Right once, at row 0 it hits peg 0 (only choice)
 *   At row 1, min(1,1)=1 so it hits the right peg in row 1
 *
 * After hitting peg, we adjust its bias by the drop column influence:
 * adjustedBias = pegBias + dropAdjustment
 *
 * Then generate random number:
 * - If rand < adjustedBias: ball goes LEFT (rightMoves unchanged)
 * - Else: ball goes RIGHT (rightMoves++)
 *
 * @param prng - Deterministic PRNG
 * @param pegMap - Pre-generated peg map
 * @param dropColumn - Player's chosen drop column (0 to rows)
 * @param rows - Number of rows (default 12)
 * @returns PathResult with decisions and final bin
 */
export function simulatePath(
  prng: PRNG,
  pegMap: PegMap,
  dropColumn: number,
  rows: number = 12
): PathResult {
  const decisions: PathDecision[] = [];
  let rightMoves = 0; // Number of Right moves so far (also final bin index)

  const dropAdjustment = getDropAdjustment(dropColumn, rows);

  for (let row = 0; row < rows; row++) {
    // Which peg does the ball hit at this row?
    // Example: row=2, rightMoves=1 -> hits peg at index 1
    const pegIndex = Math.min(rightMoves, row);

    // Get base bias for this peg
    let bias = pegMap.biases[row][pegIndex];

    // Apply drop column adjustment
    bias += dropAdjustment;

    // Clamp bias to valid range [0, 1]
    bias = Math.max(0, Math.min(1, bias));

    // Generate random number for this decision
    const rand = prng.next();

    // Decide left or right
    if (rand < bias) {
      // Ball goes LEFT
      decisions.push("L");
      // rightMoves stays the same
    } else {
      // Ball goes RIGHT
      decisions.push("R");
      rightMoves++;
    }
  }

  // Final bin index equals number of Right moves
  // Range: 0 (all Left) to rows (all Right)
  return {
    decisions,
    finalBin: rightMoves,
  };
}

/**
 * Verify a path against stored decisions
 * Used for debugging and verification
 */
export function verifyPath(
  decisions: PathDecision[],
  expectedFinalBin: number
): boolean {
  let rightMoves = 0;
  for (const decision of decisions) {
    if (decision === "R") rightMoves++;
  }
  return rightMoves === expectedFinalBin;
}

/**
 * Convert path decisions to bin index
 */
export function pathToBin(decisions: PathDecision[]): number {
  return decisions.filter((d) => d === "R").length;
}

// Test vectors
if ((import.meta as any).vitest) {
  const { describe, it, expect } = (import.meta as any).vitest;
  const { createPRNG } = await import("./prng");
  const { generatePegMap } = await import("./pegMap");

  describe("Pathfinder", () => {
    it("should produce correct path from test vector", () => {
      // This test will be fully implemented when we have the complete test vector
      const combinedSeedHex = "e1dddf77"; // First 4 bytes of combined seed
      const prng = createPRNG(combinedSeedHex);
      const pegMap = generatePegMap(prng, 12);

      // Drop at center (column 6) gives no adjustment
      const result = simulatePath(prng, pegMap, 6, 12);

      // With center drop and test vector, final bin should be 6
      expect(result.finalBin).toBe(6);
      expect(result.decisions).toHaveLength(12);
    });

    it("should always end with bin between 0 and rows", () => {
      const prng = createPRNG("test1234");
      const pegMap = generatePegMap(prng, 12);

      for (let drop = 0; drop <= 12; drop++) {
        const result = simulatePath(prng, pegMap, drop, 12);
        expect(result.finalBin).toBeGreaterThanOrEqual(0);
        expect(result.finalBin).toBeLessThanOrEqual(12);
      }
    });

    it("should be deterministic with same inputs", () => {
      const seed = "deadbeef";
      const prng1 = createPRNG(seed);
      const prng2 = createPRNG(seed);

      const pegMap1 = generatePegMap(prng1, 12);
      const pegMap2 = generatePegMap(prng2, 12);

      const result1 = simulatePath(prng1, pegMap1, 6, 12);
      const result2 = simulatePath(prng2, pegMap2, 6, 12);

      expect(result1.decisions).toEqual(result2.decisions);
      expect(result1.finalBin).toBe(result2.finalBin);
    });

    it("should favor left when bias is high", () => {
      // Create peg map with all biases = 0.9 (strong left bias)
      const mockPRNG: PRNG = {
        next: () => 0.9, // Always return 0.9 for bias
        nextInt: () => 0,
        getSeed: () => 0,
      };

      const pegMap = generatePegMap(mockPRNG, 5);

      // All pegs have bias 0.9, but PRNG for decisions returns 0.5
      let decisionCalls = 0;
      const decisionPRNG: PRNG = {
        next: () => 0.5, // rand < 0.9 -> LEFT
        nextInt: () => 0,
        getSeed: () => 0,
      };

      const result = simulatePath(decisionPRNG, pegMap, 6, 5);

      // All decisions should be LEFT
      expect(result.decisions.every((d) => d === "L")).toBe(true);
      expect(result.finalBin).toBe(0);
    });

    it("should favor right when bias is low", () => {
      // Create peg map with all biases = 0.1 (strong right bias)
      const mockPRNG: PRNG = {
        next: () => 0.1,
        nextInt: () => 0,
        getSeed: () => 0,
      };

      const pegMap = generatePegMap(mockPRNG, 5);

      // PRNG for decisions returns 0.5, which is > bias (0.1) -> RIGHT
      let decisionCalls = 0;
      const decisionPRNG: PRNG = {
        next: () => 0.5,
        nextInt: () => 0,
        getSeed: () => 0,
      };

      const result = simulatePath(decisionPRNG, pegMap, 6, 5);

      // All decisions should be RIGHT
      expect(result.decisions.every((d) => d === "R")).toBe(true);
      expect(result.finalBin).toBe(5);
    });
  });
}

// lib/engine/pegMap.ts

import type { PRNG } from "./prng";

/**
 * Peg Map Structure:
 *
 * Row 0:    [Peg0]
 * Row 1:   [Peg0, Peg1]
 * Row 2:  [Peg0, Peg1, Peg2]
 * ...
 * Row 11: [Peg0, Peg1, ..., Peg11]
 *
 * Each peg has a leftBias value between 0.4 and 0.6
 * leftBias = probability ball goes LEFT when hitting this peg
 * Right probability = 1 - leftBias
 */

export interface PegMap {
  rows: number;
  biases: number[][]; // biases[row][pegIndex] = leftBias
}

/**
 * Generate a deterministic peg map from a PRNG
 *
 * @param prng - Deterministic PRNG
 * @param rows - Number of rows (default 12)
 * @returns PegMap with biases rounded to 6 decimals
 *
 * Formula: leftBias = 0.5 + (rand() - 0.5) * 0.2
 * Range: [0.4, 0.6] because rand() in [0,1)
 *
 * Why 6 decimal rounding?
 * Different JavaScript engines have different floating point precision
 * Rounding ensures JSON.stringify() produces identical strings
 */
export function generatePegMap(prng: PRNG, rows: number = 12): PegMap {
  const biases: number[][] = [];

  for (let row = 0; row < rows; row++) {
    const rowBiases: number[] = [];
    const pegCount = row + 1; // Row 0 has 1 peg, Row 1 has 2, etc.

    for (let peg = 0; peg < pegCount; peg++) {
      // Generate raw random value
      const rand = prng.next();

      // Apply formula: 0.5 + (rand - 0.5) * 0.2
      // This maps [0,1] -> [0.4, 0.6]
      let leftBias = 0.5 + (rand - 0.5) * 0.2;

      // Clamp to [0.4, 0.6] for safety (should already be in range)
      leftBias = Math.max(0.4, Math.min(0.6, leftBias));

      // Round to 6 decimal places for deterministic JSON
      leftBias = Math.round(leftBias * 1_000_000) / 1_000_000;

      rowBiases.push(leftBias);
    }

    biases.push(rowBiases);
  }

  return {
    rows,
    biases,
  };
}

/**
 * Convert peg map to JSON string for hashing
 * Stable stringification is critical for verification
 */
export function pegMapToJSON(pegMap: PegMap): string {
  // JSON.stringify with consistent ordering (arrays preserve order)
  // No whitespace to ensure identical hashes
  return JSON.stringify({
    rows: pegMap.rows,
    biases: pegMap.biases,
  });
}

/**
 * Calculate adjustment factor based on drop column
 *
 * @param dropColumn - Player's chosen drop column (0 to 12)
 * @param rows - Number of rows (default 12)
 * @returns Adjustment value to add to leftBias
 *
 * Formula: adj = (dropColumn - floor(rows/2)) * 0.01
 *
 * Examples for rows=12 (floor(12/2)=6):
 * dropColumn=0: adj = (0-6)*0.01 = -0.06
 * dropColumn=6: adj = (6-6)*0.01 = 0
 * dropColumn=12: adj = (12-6)*0.01 = +0.06
 */
export function getDropAdjustment(
  dropColumn: number,
  rows: number = 12
): number {
  const center = Math.floor(rows / 2);
  return (dropColumn - center) * 0.01;
}

// Test vectors
if ((import.meta as any).vitest) {
  const { describe, it, expect } = (import.meta as any).vitest;
  const { createPRNG } = await import("./prng");

  describe("Peg Map Generation", () => {
    it("should generate correct peg map from test vector", () => {
      // From assignment: combinedSeed first 4 bytes give these values
      // First 5 rand values: 0.1106166649, 0.7625129214, 0.0439292176, 0.4578678815, 0.3438999297

      // Create a mock PRNG that returns specific values for testing
      const testValues = [
        0.1106166649, // Row 0, Peg 0
        0.7625129214, // Row 1, Peg 0
        0.0439292176, // Row 1, Peg 1
        0.4578678815, // Row 2, Peg 0
        0.3438999297, // Row 2, Peg 1
        // ... more values
      ];

      let callCount = 0;
      const mockPRNG: PRNG = {
        next: () => testValues[callCount++] ?? Math.random(),
        nextInt: () => 0,
        getSeed: () => 0,
      };

      const pegMap = generatePegMap(mockPRNG, 12);

      // Test first few expected values from assignment
      // Row 0: [0.422123]
      expect(pegMap.biases[0][0]).toBeCloseTo(0.422123, 6);

      // Row 1: [0.552503, 0.408786]
      expect(pegMap.biases[1][0]).toBeCloseTo(0.552503, 6);
      expect(pegMap.biases[1][1]).toBeCloseTo(0.408786, 6);

      // Row 2: [0.491574, 0.468780, 0.436540]
      expect(pegMap.biases[2][0]).toBeCloseTo(0.491574, 6);
      expect(pegMap.biases[2][1]).toBeCloseTo(0.46878, 6);
      expect(pegMap.biases[2][2]).toBeCloseTo(0.43654, 6);
    });

    it("should generate correct number of pegs per row", () => {
      const prng = createPRNG("deadbeef");
      const pegMap = generatePegMap(prng, 12);

      expect(pegMap.biases.length).toBe(12);
      for (let row = 0; row < 12; row++) {
        expect(pegMap.biases[row].length).toBe(row + 1);
      }
    });

    it("should clamp biases to [0.4, 0.6]", () => {
      // Create PRNG that returns extremes
      let callCount = 0;
      const extremeValues = [0, 0.999999];
      const mockPRNG: PRNG = {
        next: () => extremeValues[callCount++ % 2],
        nextInt: () => 0,
        getSeed: () => 0,
      };

      const pegMap = generatePegMap(mockPRNG, 5);

      for (const row of pegMap.biases) {
        for (const bias of row) {
          expect(bias).toBeGreaterThanOrEqual(0.4);
          expect(bias).toBeLessThanOrEqual(0.6);
        }
      }
    });

    it("should produce deterministic output with same PRNG", () => {
      const seed = "12345678";
      const prng1 = createPRNG(seed);
      const prng2 = createPRNG(seed);

      const map1 = generatePegMap(prng1, 12);
      const map2 = generatePegMap(prng2, 12);

      expect(map1).toEqual(map2);
    });

    it("should calculate drop adjustment correctly", () => {
      expect(getDropAdjustment(0, 12)).toBe(-0.06);
      expect(getDropAdjustment(6, 12)).toBe(0);
      expect(getDropAdjustment(12, 12)).toBe(0.06);
    });
  });
}

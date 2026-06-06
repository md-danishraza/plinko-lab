// tests/engine.test.ts

import { describe, it, expect } from "vitest";
import { createPRNG } from "../lib/engine/prng";
import { sha256, computeCombinedSeed } from "../lib/engine/hash";
import { generatePegMap } from "../lib/engine/pegMap";
import { simulatePath } from "../lib/engine/pathFinder";

/**
 * TEST VECTORS
 *
 * These MUST pass for the implementation to be correct.
 * The provably-fair system depends on these exact values.
 */

const TEST_VECTORS = {
  // Inputs
  rows: 12,
  serverSeed:
    "b2a5f3f32a4d9c6ee7a8c1d33456677890abcdeffedcba0987654321ffeeddcc",
  nonce: "42",
  clientSeed: "candidate-hello",

  // Expected outputs
  expectedCommitHex:
    "bb9acdc67f3f18f3345236a01f0e5072596657a9005c7d8a22cff061451a6b34",
  expectedCombinedSeed:
    "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0",

  // Expected first 5 PRNG values
  expectedPRNGValues: [
    0.1106166649, 0.7625129214, 0.0439292176, 0.4578678815, 0.3438999297,
  ],

  // Expected peg map (first few rows)
  expectedPegMap: {
    row0: [0.422123],
    row1: [0.552503, 0.408786],
    row2: [0.491574, 0.46878, 0.43654],
  },

  // Expected outcome
  dropColumn: 6, // center drop
  expectedBinIndex: 6,
};

describe("Provably-Fair Engine - Test Vectors", () => {
  describe("Step 1: Commit Hash", () => {
    it("should compute correct commitHex from serverSeed and nonce", async () => {
      const { serverSeed, nonce, expectedCommitHex } = TEST_VECTORS;

      const commitHex = await sha256(`${serverSeed}:${nonce}`);

      expect(commitHex).toBe(expectedCommitHex);
      expect(commitHex).toHaveLength(64);
    });
  });

  describe("Step 2: Combined Seed", () => {
    it("should compute correct combinedSeed", async () => {
      const { serverSeed, clientSeed, nonce, expectedCombinedSeed } =
        TEST_VECTORS;

      const combinedSeed = await computeCombinedSeed(
        serverSeed,
        clientSeed,
        nonce
      );

      expect(combinedSeed).toBe(expectedCombinedSeed);
      expect(combinedSeed).toHaveLength(64);
    });

    it("should be deterministic with same inputs", async () => {
      const { serverSeed, clientSeed, nonce } = TEST_VECTORS;

      const hash1 = await computeCombinedSeed(serverSeed, clientSeed, nonce);
      const hash2 = await computeCombinedSeed(serverSeed, clientSeed, nonce);

      expect(hash1).toBe(hash2);
    });
  });

  describe("Step 3: PRNG from Combined Seed", () => {
    it("should produce correct first 5 random values", () => {
      const { expectedCombinedSeed, expectedPRNGValues } = TEST_VECTORS;

      // Take first 8 hex chars (4 bytes) for 32-bit seed
      const seedHex = expectedCombinedSeed.slice(0, 8);
      const prng = createPRNG(seedHex);

      for (let i = 0; i < expectedPRNGValues.length; i++) {
        const actual = prng.next();
        // Allow 6 decimal precision (0.000001 tolerance)
        expect(Math.abs(actual - expectedPRNGValues[i])).toBeLessThan(0.000001);
      }
    });

    it("should produce consistent sequence when recreated", () => {
      const { expectedCombinedSeed } = TEST_VECTORS;
      const seedHex = expectedCombinedSeed.slice(0, 8);

      const prng1 = createPRNG(seedHex);
      const prng2 = createPRNG(seedHex);

      const values1 = Array.from({ length: 20 }, () => prng1.next());
      const values2 = Array.from({ length: 20 }, () => prng2.next());

      expect(values1).toEqual(values2);
    });
  });

  describe("Step 4: Peg Map Generation", () => {
    it("should generate correct peg biases from PRNG", () => {
      const { expectedCombinedSeed, expectedPegMap } = TEST_VECTORS;

      const seedHex = expectedCombinedSeed.slice(0, 8);
      const prng = createPRNG(seedHex);

      const pegMap = generatePegMap(prng, 12);

      // Test row 0
      expect(pegMap.biases[0][0]).toBeCloseTo(expectedPegMap.row0[0], 6);

      // Test row 1
      expect(pegMap.biases[1][0]).toBeCloseTo(expectedPegMap.row1[0], 6);
      expect(pegMap.biases[1][1]).toBeCloseTo(expectedPegMap.row1[1], 6);

      // Test row 2
      expect(pegMap.biases[2][0]).toBeCloseTo(expectedPegMap.row2[0], 6);
      expect(pegMap.biases[2][1]).toBeCloseTo(expectedPegMap.row2[1], 6);
      expect(pegMap.biases[2][2]).toBeCloseTo(expectedPegMap.row2[2], 6);
    });

    it("should produce stable pegMapHash", async () => {
      const { expectedCombinedSeed } = TEST_VECTORS;

      const seedHex = expectedCombinedSeed.slice(0, 8);
      const prng = createPRNG(seedHex);
      const pegMap = generatePegMap(prng, 12);

      const pegMapJson = JSON.stringify({
        rows: pegMap.rows,
        biases: pegMap.biases,
      });
      const pegMapHash = await sha256(pegMapJson);

      // Hash should be consistent (length 64, hex)
      expect(pegMapHash).toHaveLength(64);
      expect(pegMapHash).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  describe("Step 5: Path Simulation", () => {
    it("should produce correct final bin for center drop", () => {
      const { expectedCombinedSeed, dropColumn, expectedBinIndex, rows } =
        TEST_VECTORS;

      const seedHex = expectedCombinedSeed.slice(0, 8);
      const prng = createPRNG(seedHex);
      const pegMap = generatePegMap(prng, rows);

      const result = simulatePath(prng, pegMap, dropColumn, rows);

      expect(result.finalBin).toBe(expectedBinIndex);
      expect(result.decisions).toHaveLength(rows);
    });

    it("should produce deterministic path with same inputs", () => {
      const { expectedCombinedSeed, dropColumn, rows } = TEST_VECTORS;
      const seedHex = expectedCombinedSeed.slice(0, 8);

      const runSimulation = () => {
        const prng = createPRNG(seedHex);
        const pegMap = generatePegMap(prng, rows);
        return simulatePath(prng, pegMap, dropColumn, rows);
      };

      const result1 = runSimulation();
      const result2 = runSimulation();

      expect(result1.decisions).toEqual(result2.decisions);
      expect(result1.finalBin).toBe(result2.finalBin);
    });
  });

  describe("Step 6: Full End-to-End", () => {
    it("should complete full round simulation matching assignment", async () => {
      const {
        serverSeed,
        clientSeed,
        nonce,
        rows,
        dropColumn,
        expectedBinIndex,
        expectedCommitHex,
        expectedCombinedSeed,
      } = TEST_VECTORS;

      // 1. Create round commit
      const commitHex = await sha256(`${serverSeed}:${nonce}`);
      expect(commitHex).toBe(expectedCommitHex);

      // 2. Compute combined seed
      const combinedSeed = await computeCombinedSeed(
        serverSeed,
        clientSeed,
        nonce
      );
      expect(combinedSeed).toBe(expectedCombinedSeed);

      // 3. Generate PRNG from combined seed
      const seedHex = combinedSeed.slice(0, 8);
      const prng = createPRNG(seedHex);

      // 4. Generate peg map
      const pegMap = generatePegMap(prng, rows);

      // 5. Simulate path
      const result = simulatePath(prng, pegMap, dropColumn, rows);

      // 6. Verify outcome
      expect(result.finalBin).toBe(expectedBinIndex);

      // 7. Verify path length
      expect(result.decisions.length).toBe(rows);

      console.log("✅ Full round simulation passed!");
      console.log(`   Commit: ${commitHex.slice(0, 16)}...`);
      console.log(`   Combined: ${combinedSeed.slice(0, 16)}...`);
      console.log(`   Path: ${result.decisions.join("")}`);
      console.log(`   Bin: ${result.finalBin}`);
    });
  });
});

/**
 * Additional Determinism Tests
 */
describe("Determinism Guarantees", () => {
  it("should produce same peg map across multiple runs with same seed", async () => {
    const combinedSeed =
      "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0";
    const seedHex = combinedSeed.slice(0, 8);

    const generateMap = () => {
      const prng = createPRNG(seedHex);
      return generatePegMap(prng, 12);
    };

    const map1 = generateMap();
    const map2 = generateMap();

    expect(JSON.stringify(map1)).toBe(JSON.stringify(map2));
  });

  it("should produce same path across multiple runs with same inputs", async () => {
    const combinedSeed =
      "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0";
    const seedHex = combinedSeed.slice(0, 8);
    const dropColumn = 6;

    const simulate = () => {
      const prng = createPRNG(seedHex);
      const pegMap = generatePegMap(prng, 12);
      return simulatePath(prng, pegMap, dropColumn, 12);
    };

    const result1 = simulate();
    const result2 = simulate();

    expect(result1.decisions).toEqual(result2.decisions);
    expect(result1.finalBin).toBe(result2.finalBin);
  });

  it("should handle different drop columns correctly", async () => {
    const combinedSeed =
      "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0";
    const seedHex = combinedSeed.slice(0, 8);

    // Drop at different columns should produce different outcomes
    const outcomes = new Set();

    for (let col = 0; col <= 12; col++) {
      const prng = createPRNG(seedHex);
      const pegMap = generatePegMap(prng, 12);
      const result = simulatePath(prng, pegMap, col, 12);
      outcomes.add(result.finalBin);
    }

    // Not all outcomes are guaranteed different, but there should be variety
    expect(outcomes.size).toBeGreaterThan(1);
  });
});

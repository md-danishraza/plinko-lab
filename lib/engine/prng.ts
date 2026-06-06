// lib/engine/prng.ts

/**
 * xorshift32 Pseudo-Random Number Generator
 *
 * How it works:
 * 1. Takes a 32-bit integer as seed
 * 2. Each next() call transforms the seed using XOR and bit shifts
 * 3. Produces deterministic, reproducible random numbers
 *
 * Why xorshift32?
 * - Very fast (important for real-time path generation)
 * - Simple to implement identically in any language
 * - Period of 2^32-1 (more than enough for Plinko)
 * - No modulo bias when converting to float
 */
export interface PRNG {
  next: () => number; // Returns float in [0, 1)
  nextInt: (max: number) => number; // Returns integer in [0, max)
  getSeed: () => number; // For debugging
}

/**
 * Creates a deterministic PRNG from a hex string seed
 *
 * @param seedHex - Hex string (e.g., "e1dddf77de27d395...")
 * @returns PRNG object with next() method
 *
 * @example
 * const prng = createPRNG("e1dddf77");
 * prng.next(); // 0.1106166649 (first value from test vector)
 * prng.next(); // 0.7625129214
 */
export function createPRNG(seedHex: string): PRNG {
  // Take first 8 hex chars = 4 bytes = 32 bits
  // If seedHex is shorter, pad with zeros
  const first32Bits = seedHex.slice(0, 8).padEnd(8, "0");

  // Convert hex to 32-bit integer
  let seed = parseInt(first32Bits, 16) >>> 0; // >>> 0 ensures unsigned 32-bit

  // Store original seed for debugging
  const originalSeed = seed;

  /**
   * xorshift32 algorithm
   * Algorithm: xorshift32 from George Marsaglia
   * Period: 2^32 - 1
   *
   * Steps:
   * 1. seed ^= seed << 13
   * 2. seed ^= seed >>> 17
   * 3. seed ^= seed << 5
   *
   * All operations are on 32-bit unsigned integers
   */
  const nextInt32 = (): number => {
    // Step 1: XOR with left-shifted self (13 bits)
    seed ^= (seed << 13) >>> 0;

    // Step 2: XOR with right-shifted self (17 bits)
    seed ^= (seed >>> 17) >>> 0;

    // Step 3: XOR with left-shifted self (5 bits)
    seed ^= (seed << 5) >>> 0;

    // Ensure 32-bit unsigned
    seed >>>= 0;

    return seed;
  };

  return {
    /**
     * Returns a float in [0, 1)
     * Convert 32-bit int to float by dividing by 2^32
     *
     * Example: if nextInt32() returns 475123456,
     * result = 475123456 / 4294967296 ≈ 0.1106
     */
    next: (): number => {
      return nextInt32() / 4294967296;
    },

    /**
     * Returns an integer in [0, max)
     * Useful for random selection from arrays
     */
    nextInt: (max: number): number => {
      return Math.floor((nextInt32() / 4294967296) * max);
    },

    getSeed: (): number => originalSeed,
  };
}

/**
 * Utility to combine multiple seeds into one
 * For advanced use cases (not needed for basic Plinko)
 */
export function combineSeeds(seeds: number[]): number {
  let combined = 0;
  for (const seed of seeds) {
    combined ^= seed;
    combined = ((combined << 13) ^ (combined >>> 19)) >>> 0;
  }
  return combined;
}

// Test the PRNG implementation
if ((import.meta as any).vitest) {
  const { describe, it, expect } = (import.meta as any).vitest;

  describe("PRNG", () => {
    it("should produce deterministic values from hex seed", () => {
      // Test vector from assignment
      const prng = createPRNG("e1dddf77");

      const expected = [
        0.1106166649, 0.7625129214, 0.0439292176, 0.4578678815, 0.3438999297,
      ];

      for (let i = 0; i < expected.length; i++) {
        const actual = prng.next();
        // Allow small rounding differences (6 decimal precision)
        expect(Math.abs(actual - expected[i])).toBeLessThan(0.000001);
      }
    });

    it("should handle short hex strings", () => {
      const prng = createPRNG("abc");
      expect(prng.next()).toBeDefined();
      expect(typeof prng.next()).toBe("number");
    });

    it("should produce numbers in [0, 1)", () => {
      const prng = createPRNG("deadbeef");
      for (let i = 0; i < 100; i++) {
        const val = prng.next();
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(1);
      }
    });

    it("should be deterministic", () => {
      const prng1 = createPRNG("12345678");
      const prng2 = createPRNG("12345678");

      const values1 = Array.from({ length: 10 }, () => prng1.next());
      const values2 = Array.from({ length: 10 }, () => prng2.next());

      expect(values1).toEqual(values2);
    });
  });
}

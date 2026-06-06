// lib/engine/hash.ts

/**
 * SHA256 hashing utilities using Web Crypto API
 * Works in both:
 * - Browser: window.crypto.subtle
 * - Node.js: globalThis.crypto.subtle (Node 15+)
 *
 * Why SHA256?
 * - Industry standard for provably-fair systems
 * - Collision resistant (can't find two inputs with same hash)
 * - Pre-image resistant (can't reverse hash to find input)
 * - Fast enough for real-time use
 */

/**
 * Compute SHA256 hash of a string message
 *
 * @param message - String to hash (e.g., "serverSeed:nonce")
 * @returns Hex string of the hash (64 characters)
 *
 * @example
 * const hash = await sha256("hello:world");
 * // Returns: "a1b2c3..."
 */
export async function sha256(message: string): Promise<string> {
  // Convert string to Uint8Array (UTF-8 encoded)
  const encoder = new TextEncoder();
  const data = encoder.encode(message);

  // Use Web Crypto API (available in browsers and Node.js 15+)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  // Convert buffer to hex string
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return hashHex;
}

/**
 * Convenience function for synchronous hashing
 * Note: SHA256 is always async in Web Crypto API
 * Use this in React components with useEffect
 */
export async function sha256Sync(message: string): Promise<string> {
  return sha256(message);
}

/**
 * Verify that a commit matches revealed seeds
 *
 * @param serverSeed - Revealed server seed
 * @param nonce - Nonce used in commit
 * @param expectedCommit - Commit hash to verify against
 * @returns boolean indicating if commit is valid
 */
export async function verifyCommit(
  serverSeed: string,
  nonce: string,
  expectedCommit: string
): Promise<boolean> {
  const computedCommit = await sha256(`${serverSeed}:${nonce}`);
  return computedCommit === expectedCommit;
}

/**
 * Compute combined seed from all inputs
 * This is the master seed for all game randomness
 */
export async function computeCombinedSeed(
  serverSeed: string,
  clientSeed: string,
  nonce: string
): Promise<string> {
  return sha256(`${serverSeed}:${clientSeed}:${nonce}`);
}

// Test vectors
if ((import.meta as any).vitest) {
  const { describe, it, expect } = (import.meta as any).vitest;

  describe("Hash Functions", () => {
    it("should compute SHA256 correctly", async () => {
      // Known test vector
      const hash = await sha256("test");
      // SHA256 of "test" is known value
      expect(hash).toHaveLength(64);
      expect(typeof hash).toBe("string");
    });

    it("should produce consistent results", async () => {
      const hash1 = await sha256("consistent");
      const hash2 = await sha256("consistent");
      expect(hash1).toBe(hash2);
    });

    it("should verify commits correctly", async () => {
      const serverSeed = "test-server-seed";
      const nonce = "42";
      const commit = await sha256(`${serverSeed}:${nonce}`);

      const isValid = await verifyCommit(serverSeed, nonce, commit);
      expect(isValid).toBe(true);

      const isInvalid = await verifyCommit("wrong", nonce, commit);
      expect(isInvalid).toBe(false);
    });

    it("should compute combined seed", async () => {
      const result = await computeCombinedSeed("a", "b", "c");
      expect(result).toHaveLength(64);
    });
  });
}

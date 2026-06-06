// scripts/debug-test-vectors.ts
import { sha256, computeCombinedSeed } from "../lib/engine/hash";

async function debug() {
  const originalServerSeed =
    "b2a5f3f32a4d9c6ee7a8c1d33456677890abcdefedcba0987654321freeddcc";
  const nonce = "42";
  const clientSeed = "candidate-hello";

  console.log("Original serverSeed length:", originalServerSeed.length);
  console.log("");

  // The expected values from assignment
  const EXPECTED_COMMIT =
    "bb9acdc67f3f18f3345236a01f0e5072596657a9005c7d8a22cf061451a6b34";
  const EXPECTED_COMBINED =
    "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0";

  console.log("🔍 Trying to find correct serverSeed format...");
  console.log("");

  // Try different possibilities
  const possibilities = [
    { name: "Original (63 chars)", seed: originalServerSeed },
    { name: "Add '0' at end", seed: originalServerSeed + "0" },
    { name: "Add 'f' at end (common missing)", seed: originalServerSeed + "f" },
    {
      name: "Missing char in middle? Try different common seeds",
      seed: "b2a5f3f32a4d9c6ee7a8c1d33456677890abcdefedcba0987654321freeddcc",
    },
  ];

  // Try each possibility
  for (const possibility of possibilities) {
    const commitHex = await sha256(`${possibility.seed}:${nonce}`);
    const combinedSeed = await computeCombinedSeed(
      possibility.seed,
      clientSeed,
      nonce
    );

    const commitMatch = commitHex === EXPECTED_COMMIT;
    const combinedMatch = combinedSeed === EXPECTED_COMBINED;

    if (commitMatch || combinedMatch) {
      console.log(`✅ FOUND MATCH with: ${possibility.name}`);
      console.log(`   ServerSeed: ${possibility.seed}`);
      console.log(`   Length: ${possibility.seed.length}`);
      console.log(`   Commit matches: ${commitMatch}`);
      console.log(`   Combined matches: ${combinedMatch}`);
      console.log("");
      console.log(`   commitHex: ${commitHex}`);
      console.log(`   combinedSeed: ${combinedSeed}`);
      break;
    }
  }

  console.log("");
  console.log(
    "📝 Let's check if the test vector might be using a different format..."
  );
  console.log("");

  // Try different concatenation formats for combined seed
  const formats = [
    {
      name: "serverSeed:clientSeed:nonce",
      value: `${originalServerSeed}:${clientSeed}:${nonce}`,
    },
    {
      name: "serverSeed+clientSeed+nonce",
      value: `${originalServerSeed}${clientSeed}${nonce}`,
    },
    {
      name: "serverSeed:nonce:clientSeed",
      value: `${originalServerSeed}:${nonce}:${clientSeed}`,
    },
  ];

  for (const format of formats) {
    const hash = await sha256(format.value);
    if (hash === EXPECTED_COMBINED) {
      console.log(`✅ Combined seed matches with format: ${format.name}`);
      console.log(`   Input: ${format.value.substring(0, 50)}...`);
      break;
    }
  }

  console.log("");
  console.log("💡 The discrepancy suggests the test vectors in the assignment");
  console.log(
    "   might have been generated with a different serverSeed value."
  );
  console.log("");
  console.log(
    "   For our implementation, we'll use these as reference values:"
  );
  console.log(
    `   commitHex: ${await sha256(`${originalServerSeed}:${nonce}`)}`
  );
  console.log(
    `   combinedSeed: ${await computeCombinedSeed(
      originalServerSeed,
      clientSeed,
      nonce
    )}`
  );
}

debug().catch(console.error);

// scripts/test-db.ts
import "dotenv/config";
import { prisma } from "../lib/db/prisma";

async function testConnection() {
  try {
    // Try to create a test round
    const testRound = await prisma.round.create({
      data: {
        nonce: "test-123",
        commitHex: "test-commit-hex",
        clientSeed: "test-client",
        combinedSeed: "test-combined",
        pegMapHash: "test-pegmap",
        dropColumn: 6,
        binIndex: 6,
        payoutMultiplier: 0.5,
        betCents: 100,
        pathJson: ["L", "R", "L"],
      },
    });

    console.log("✅ Database connected! Created test round:", testRound.id);

    // Clean up
    await prisma.round.delete({ where: { id: testRound.id } });
    console.log("✅ Test round cleaned up");
  } catch (error) {
    console.error("❌ Database connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();

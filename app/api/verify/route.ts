// app/api/verify/route.ts - Add roundId parameter

import { simulateRound } from "@/lib/fairness/commitReveal";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const serverSeed = searchParams.get("serverSeed");
    const clientSeed = searchParams.get("clientSeed");
    const nonce = searchParams.get("nonce");
    const dropColumn = searchParams.get("dropColumn");
    const roundId = searchParams.get("roundId"); // NEW
    const rows = parseInt(searchParams.get("rows") || "12");

    // Validate inputs
    if (!serverSeed || !clientSeed || !nonce || !dropColumn) {
      return NextResponse.json(
        {
          error:
            "Missing required parameters: serverSeed, clientSeed, nonce, dropColumn",
        },
        { status: 400 }
      );
    }

    const dropColumnNum = parseInt(dropColumn);
    if (isNaN(dropColumnNum) || dropColumnNum < 0 || dropColumnNum > 12) {
      return NextResponse.json(
        { error: "dropColumn must be between 0 and 12" },
        { status: 400 }
      );
    }

    // Simulate the round
    const simulation = await simulateRound({
      rows,
      serverSeed,
      clientSeed,
      nonce,
      dropColumn: dropColumnNum,
    });

    // If roundId provided, fetch stored round for comparison
    let storedRound = null;
    if (roundId) {
      const prisma = (await import("@/lib/db/prisma")).prisma;
      storedRound = await prisma.round.findUnique({
        where: { id: roundId },
      });
    }

    return NextResponse.json({
      commitHex: simulation.commitHex,
      combinedSeed: simulation.combinedSeed,
      pegMapHash: simulation.pegMapHash,
      binIndex: simulation.finalBin,
      path: simulation.path,
      prngFirstValues: simulation.prngFirstValues,
      ...(storedRound && {
        storedRound: {
          commitHex: storedRound.commitHex,
          pegMapHash: storedRound.pegMapHash,
          binIndex: storedRound.binIndex,
          status: storedRound.status,
        },
      }),
      ...(roundId && { roundId }),
    });
  } catch (error) {
    console.error("Error verifying round:", error);
    return NextResponse.json(
      { error: "Failed to verify round" },
      { status: 500 }
    );
  }
}

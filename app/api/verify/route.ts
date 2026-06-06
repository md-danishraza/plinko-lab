// app/api/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import { simulateRound } from "@/lib/fairness/commitReveal";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const serverSeed = searchParams.get("serverSeed");
    const clientSeed = searchParams.get("clientSeed");
    const nonce = searchParams.get("nonce");
    const dropColumn = searchParams.get("dropColumn");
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

    // Simulate the round with given parameters
    const simulation = await simulateRound({
      rows,
      serverSeed,
      clientSeed,
      nonce,
      dropColumn: dropColumnNum,
    });

    return NextResponse.json({
      commitHex: simulation.commitHex,
      combinedSeed: simulation.combinedSeed,
      pegMapHash: simulation.pegMapHash,
      binIndex: simulation.finalBin,
      path: simulation.path,
      prngFirstValues: simulation.prngFirstValues,
    });
  } catch (error) {
    console.error("Error verifying round:", error);
    return NextResponse.json(
      { error: "Failed to verify round" },
      { status: 500 }
    );
  }
}

// app/api/rounds/[id]/start/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { simulateRound } from "@/lib/fairness/commitReveal";
import { PAYOUT_MULTIPLIERS } from "@/lib/types/round";

// start round
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { clientSeed, betCents, dropColumn } = body;

    // Validate inputs
    if (!clientSeed || typeof clientSeed !== "string") {
      return NextResponse.json(
        { error: "clientSeed is required" },
        { status: 400 }
      );
    }

    if (!betCents || typeof betCents !== "number" || betCents <= 0) {
      return NextResponse.json(
        { error: "Valid betCents is required" },
        { status: 400 }
      );
    }

    if (typeof dropColumn !== "number" || dropColumn < 0 || dropColumn > 12) {
      return NextResponse.json(
        { error: "dropColumn must be between 0 and 12" },
        { status: 400 }
      );
    }

    // Get the round from database
    const round = await prisma.round.findUnique({
      where: { id },
    });

    if (!round) {
      return NextResponse.json({ error: "Round not found" }, { status: 404 });
    }

    if (round.status !== "CREATED") {
      return NextResponse.json(
        { error: `Round already ${round.status}` },
        { status: 400 }
      );
    }

    // Simulate the round using the fairness engine
    const simulation = await simulateRound({
      rows: 12,
      serverSeed: round.serverSeed!,
      clientSeed,
      nonce: round.nonce,
      dropColumn,
    });

    // Calculate payout
    const payoutMultiplier = PAYOUT_MULTIPLIERS[simulation.finalBin];
    const payoutCents = Math.floor(betCents * payoutMultiplier);

    // Update round in database
    const updatedRound = await prisma.round.update({
      where: { id },
      data: {
        clientSeed,
        combinedSeed: simulation.combinedSeed,
        pegMapHash: simulation.pegMapHash,
        dropColumn,
        binIndex: simulation.finalBin,
        payoutMultiplier,
        betCents,
        pathJson: simulation.path,
        status: "STARTED",
      },
    });

    return NextResponse.json({
      roundId: updatedRound.id,
      pegMapHash: updatedRound.pegMapHash,
      path: simulation.path,
      binIndex: updatedRound.binIndex,
      payoutMultiplier: updatedRound.payoutMultiplier,
      payoutCents,
    });
  } catch (error) {
    console.error("Error starting round:", error);
    return NextResponse.json(
      { error: "Failed to start round" },
      { status: 500 }
    );
  }
}

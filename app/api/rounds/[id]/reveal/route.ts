// app/api/rounds/[id]/reveal/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

// reveal round
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const round = await prisma.round.findUnique({
      where: { id },
    });

    if (!round) {
      return NextResponse.json({ error: "Round not found" }, { status: 404 });
    }

    if (round.status !== "STARTED") {
      return NextResponse.json(
        { error: `Round cannot be revealed (status: ${round.status})` },
        { status: 400 }
      );
    }

    // Reveal the server seed
    const updatedRound = await prisma.round.update({
      where: { id },
      data: {
        status: "REVEALED",
        revealedAt: new Date(),
      },
    });

    return NextResponse.json({
      serverSeed: round.serverSeed,
      nonce: round.nonce,
      commitHex: round.commitHex,
      revealedAt: updatedRound.revealedAt,
    });
  } catch (error) {
    console.error("Error revealing round:", error);
    return NextResponse.json(
      { error: "Failed to reveal round" },
      { status: 500 }
    );
  }
}

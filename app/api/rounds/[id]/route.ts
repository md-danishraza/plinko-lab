// app/api/rounds/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(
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

    // Don't reveal server seed unless round is revealed
    const response = {
      id: round.id,
      createdAt: round.createdAt,
      status: round.status,
      nonce: round.nonce,
      commitHex: round.commitHex,
      clientSeed: round.clientSeed,
      combinedSeed: round.combinedSeed,
      pegMapHash: round.pegMapHash,
      rows: round.rows,
      dropColumn: round.dropColumn,
      binIndex: round.binIndex,
      payoutMultiplier: round.payoutMultiplier,
      betCents: round.betCents,
      pathJson: round.pathJson,
      revealedAt: round.revealedAt,
      ...(round.status === "REVEALED" && { serverSeed: round.serverSeed }),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching round:", error);
    return NextResponse.json(
      { error: "Failed to fetch round" },
      { status: 500 }
    );
  }
}

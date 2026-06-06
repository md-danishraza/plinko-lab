// app/api/rounds/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { generateServerSeed, generateNonce } from "@/lib/fairness/commitReveal";
import { sha256 } from "@/lib/engine/hash";

// list rounds
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");

    const rounds = await prisma.round.findMany({
      take: Math.min(limit, 50), // Max 50 rounds
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        createdAt: true,
        status: true,
        dropColumn: true,
        binIndex: true,
        betCents: true,
        payoutMultiplier: true,
      },
    });

    return NextResponse.json({ rounds });
  } catch (error) {
    console.error("Error fetching rounds:", error);
    return NextResponse.json(
      { error: "Failed to fetch rounds" },
      { status: 500 }
    );
  }
}

// create commit
export async function POST(request: NextRequest) {
  try {
    // Generate new server seed and nonce
    const serverSeed = generateServerSeed();
    const nonce = generateNonce();

    // Compute commit hash (what we reveal before the round)
    const commitHex = await sha256(`${serverSeed}:${nonce}`);

    // Create round in database
    const round = await prisma.round.create({
      data: {
        nonce,
        commitHex,
        serverSeed, // Stored but not revealed until later
        clientSeed: "", // Will be updated when round starts
        combinedSeed: "", // Will be updated when round starts
        pegMapHash: "", // Will be updated when round starts
        dropColumn: 0, // Placeholder
        binIndex: 0, // Placeholder
        payoutMultiplier: 0, // Placeholder
        betCents: 0, // Placeholder
        pathJson: [], // Placeholder
        status: "CREATED",
      },
    });

    return NextResponse.json({
      roundId: round.id,
      commitHex: round.commitHex,
      nonce: round.nonce,
      status: round.status,
    });
  } catch (error) {
    console.error("Error creating round:", error);
    return NextResponse.json(
      { error: "Failed to create round" },
      { status: 500 }
    );
  }
}

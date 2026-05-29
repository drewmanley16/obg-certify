import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const credential = await prisma.credential.findUnique({
    where: { id },
    select: {
      id: true,
      studentName: true,
      courseName: true,
      issueDate: true,
      claimedAt: true,
      walletAddress: true,
      tokenId: true,
    },
  });

  if (!credential) {
    return NextResponse.json({ error: "Credential not found" }, { status: 404 });
  }

  return NextResponse.json({ credential });
}

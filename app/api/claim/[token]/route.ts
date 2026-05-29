import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mintCredentialNFT } from "@/lib/mint";
import { buildTokenMetadata, uploadMetadataToIPFS } from "@/lib/metadata";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const credential = await prisma.credential.findUnique({
    where: { claimToken: token },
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
    return NextResponse.json({ error: "Invalid claim token" }, { status: 404 });
  }

  return NextResponse.json({ credential });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const { walletAddress } = await req.json();

  if (!walletAddress || !/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
    return NextResponse.json({ error: "Invalid wallet address" }, { status: 400 });
  }

  const credential = await prisma.credential.findUnique({
    where: { claimToken: token },
  });

  if (!credential) {
    return NextResponse.json({ error: "Invalid claim token" }, { status: 404 });
  }

  if (credential.claimedAt) {
    return NextResponse.json({ error: "Credential already claimed" }, { status: 409 });
  }

  try {
    // Build and upload metadata
    const metadata = buildTokenMetadata({
      credentialId: credential.id,
      studentName: credential.studentName,
      courseName: credential.courseName,
      issueDate: credential.issueDate,
    });

    const tokenURI = await uploadMetadataToIPFS(metadata);

    // Mint NFT
    const { tokenId, txHash } = await mintCredentialNFT({
      recipientAddress: walletAddress as `0x${string}`,
      studentName: credential.studentName,
      courseName: credential.courseName,
      credentialId: credential.id,
      tokenURI,
    });

    // Update DB
    await prisma.credential.update({
      where: { id: credential.id },
      data: { walletAddress, tokenId, claimedAt: new Date() },
    });

    return NextResponse.json({ tokenId, txHash, credentialId: credential.id });
  } catch (err) {
    console.error("[claim] mint error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

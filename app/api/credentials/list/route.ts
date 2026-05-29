import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const credentials = await prisma.credential.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ credentials });
  } catch (err) {
    console.error("[list] DB error:", err);
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

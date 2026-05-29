import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendCredentialEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { credentialId } = await req.json();
  const credential = await prisma.credential.findUnique({ where: { id: credentialId } });

  if (!credential) {
    return NextResponse.json({ error: "Credential not found" }, { status: 404 });
  }

  await sendCredentialEmail({
    to: credential.email,
    studentName: credential.studentName,
    courseName: credential.courseName,
    claimToken: credential.claimToken,
    credentialId: credential.id,
  });

  await prisma.credential.update({
    where: { id: credential.id },
    data: { emailSentAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendCredentialEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { studentName, email, courseName } = await req.json();

  if (!studentName?.trim() || !email?.trim()) {
    return NextResponse.json({ error: "studentName and email are required" }, { status: 400 });
  }

  const claimToken = nanoid(32);

  let credential;
  try {
    credential = await prisma.credential.create({
      data: {
        studentName: studentName.trim(),
        email: email.trim().toLowerCase(),
        courseName: courseName?.trim() || "Oregon Blockchain Group: Blockchain 101",
        claimToken,
      },
    });
  } catch (err) {
    console.error("[issue] DB error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }

  // Send email
  try {
    await sendCredentialEmail({
      to: credential.email,
      studentName: credential.studentName,
      courseName: credential.courseName,
      claimToken,
      credentialId: credential.id,
    });
    await prisma.credential.update({
      where: { id: credential.id },
      data: { emailSentAt: new Date() },
    });
  } catch (err) {
    console.error("Email send failed:", err);
  }

  return NextResponse.json({ credential }, { status: 201 });
}

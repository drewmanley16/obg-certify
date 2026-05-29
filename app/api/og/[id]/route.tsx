import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const credential = await prisma.credential.findUnique({
    where: { id },
    select: { studentName: true, courseName: true, issueDate: true, claimedAt: true },
  });

  const name = credential?.studentName ?? "Student";
  const course = credential?.courseName ?? "Oregon Blockchain Group: Blockchain 101";
  const date = credential?.issueDate
    ? new Date(credential.issueDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "";
  const verified = !!credential?.claimedAt;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          background: "#1a1a2e",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          position: "relative",
        }}
      >
        {/* Corner marks */}
        <div style={{ position: "absolute", top: 20, left: 20, width: 30, height: 30, borderTop: "1px solid rgba(255,255,255,0.2)", borderLeft: "1px solid rgba(255,255,255,0.2)" }} />
        <div style={{ position: "absolute", top: 20, right: 20, width: 30, height: 30, borderTop: "1px solid rgba(255,255,255,0.2)", borderRight: "1px solid rgba(255,255,255,0.2)" }} />
        <div style={{ position: "absolute", bottom: 20, left: 20, width: 30, height: 30, borderBottom: "1px solid rgba(255,255,255,0.2)", borderLeft: "1px solid rgba(255,255,255,0.2)" }} />
        <div style={{ position: "absolute", bottom: 20, right: 20, width: 30, height: 30, borderBottom: "1px solid rgba(255,255,255,0.2)", borderRight: "1px solid rgba(255,255,255,0.2)" }} />

        {/* Inner border */}
        <div style={{ position: "absolute", inset: 32, border: "1px solid rgba(255,255,255,0.06)" }} />

        {/* Top label */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32, opacity: 0.5 }}>
          <div style={{ width: 60, height: 1, background: "rgba(255,255,255,0.3)" }} />
          <span style={{ color: "white", fontSize: 13, letterSpacing: "0.3em", textTransform: "uppercase" }}>
            Oregon Blockchain Group
          </span>
          <div style={{ width: 60, height: 1, background: "rgba(255,255,255,0.3)" }} />
        </div>

        {/* Title */}
        <div style={{ color: "white", fontSize: 18, letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 40, opacity: 0.4 }}>
          Certificate of Completion
        </div>

        {/* Name */}
        <div style={{ color: "white", fontSize: 72, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 16, textAlign: "center", padding: "0 80px" }}>
          {name}
        </div>

        {/* Course */}
        <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 24, marginBottom: 8 }}>
          has completed
        </div>
        <div style={{ color: "white", fontSize: 28, fontWeight: 500, opacity: 0.85, textAlign: "center", padding: "0 120px" }}>
          {course}
        </div>

        {/* Bottom row */}
        <div style={{ position: "absolute", bottom: 48, left: 64, right: 64, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 13 }}>
            {date}
          </div>
          {verified && (
            <div style={{ color: "#34d399", fontSize: 13, letterSpacing: "0.05em" }}>
              ✓ VERIFIED ON BASE BLOCKCHAIN
            </div>
          )}
          <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 13 }}>
            oregonblockchain.org
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}

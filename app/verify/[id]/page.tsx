import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://certify.oregonblockchain.org";
const LINKEDIN_ORG_ID = process.env.NEXT_PUBLIC_LINKEDIN_ORG_ID || "";
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const credential = await prisma.credential.findUnique({ where: { id } });
  if (!credential) return { title: "Credential Not Found" };
  return {
    title: `${credential.studentName} — ${credential.courseName} | OBG`,
    description: `Verified credential from Oregon Blockchain Group. ${credential.studentName} completed ${credential.courseName}.`,
  };
}

export default async function VerifyPage({ params }: Props) {
  const { id } = await params;
  const credential = await prisma.credential.findUnique({ where: { id } });
  if (!credential) notFound();

  const issueDate = credential.issueDate.toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
  const issueYear = credential.issueDate.getFullYear().toString();
  const issueMonth = (credential.issueDate.getMonth() + 1).toString();
  const certUrl = `${APP_URL}/verify/${id}`;

  const linkedInUrl = LINKEDIN_ORG_ID
    ? `https://www.linkedin.com/profile/add?${new URLSearchParams({
        startTask: "CERTIFICATION_NAME",
        name: credential.courseName,
        organizationId: LINKEDIN_ORG_ID,
        issueYear,
        issueMonth,
        certUrl,
        certId: id,
      }).toString()}`
    : null;

  const baseScanUrl = CONTRACT_ADDRESS && credential.tokenId
    ? `https://basescan.org/token/${CONTRACT_ADDRESS}?a=${credential.tokenId}`
    : null;

  const openSeaUrl = CONTRACT_ADDRESS && credential.tokenId
    ? `https://opensea.io/assets/base/${CONTRACT_ADDRESS}/${credential.tokenId}`
    : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f4f4f0",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 24px",
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>

      {/* Certificate */}
      <div style={{
        width: "100%",
        maxWidth: 780,
        background: "white",
        boxShadow: "0 4px 6px rgba(0,0,0,0.04), 0 20px 60px rgba(0,0,0,0.10)",
        position: "relative",
        overflow: "hidden",
      }}>

        {/* Color bar - OBG brand colors */}
        <div style={{ display: "flex", height: 6 }}>
          <div style={{ flex: 1, background: "#2b5aab" }} />
          <div style={{ flex: 1, background: "#2bb8cc" }} />
          <div style={{ flex: 1, background: "#f5a623" }} />
          <div style={{ flex: 1, background: "#3bad6b" }} />
        </div>

        <div style={{ padding: "52px 64px 48px" }}>

          {/* Header row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 52 }}>
            <Image
              src="/obg-logo.png"
              alt="Oregon Blockchain Group"
              width={180}
              height={60}
              style={{ objectFit: "contain", objectPosition: "left" }}
            />
            <div style={{ textAlign: "right" }}>
              <p style={{ color: "#9ca3af", fontSize: 12, letterSpacing: "0.08em", margin: 0 }}>
                {credential.claimedAt ? (
                  <span style={{ color: "#16a34a", fontWeight: 600 }}>✓ VERIFIED ON-CHAIN</span>
                ) : "ISSUED"}
              </p>
              <p style={{ color: "#d1d5db", fontSize: 11, margin: "4px 0 0", letterSpacing: "0.05em" }}>
                BASE BLOCKCHAIN
              </p>
            </div>
          </div>

          {/* Certificate type */}
          <p style={{
            color: "#9ca3af",
            fontSize: 11,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            margin: "0 0 16px",
            fontWeight: 500,
          }}>
            Certificate of Completion
          </p>

          {/* Divider */}
          <div style={{ height: 1, background: "#f3f4f6", marginBottom: 36 }} />

          {/* Body */}
          <p style={{ color: "#9ca3af", fontSize: 15, margin: "0 0 12px", fontWeight: 400 }}>
            This certifies that
          </p>

          <h1 style={{
            color: "#111827",
            fontSize: "clamp(2.4rem, 5vw, 3.4rem)",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            margin: "0 0 20px",
          }}>
            {credential.studentName}
          </h1>

          <p style={{ color: "#9ca3af", fontSize: 15, margin: "0 0 10px" }}>
            has successfully completed
          </p>

          <p style={{
            color: "#2b5aab",
            fontSize: "clamp(1.1rem, 2.5vw, 1.45rem)",
            fontWeight: 600,
            margin: "0 0 52px",
            letterSpacing: "-0.01em",
          }}>
            {credential.courseName}
          </p>

          {/* Bottom rule */}
          <div style={{ height: 1, background: "#f3f4f6", marginBottom: 32 }} />

          {/* Footer row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 24 }}>
            <div style={{ display: "flex", gap: 48 }}>
              <div>
                <p style={{ color: "#9ca3af", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 4px" }}>
                  Date Issued
                </p>
                <p style={{ color: "#374151", fontSize: 14, fontWeight: 500, margin: 0 }}>{issueDate}</p>
              </div>
              <div>
                <p style={{ color: "#9ca3af", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 4px" }}>
                  Credential ID
                </p>
                <p style={{ color: "#9ca3af", fontSize: 11, fontFamily: "monospace", margin: 0 }}>
                  {id.slice(0, 20)}…
                </p>
              </div>
              {credential.tokenId && (
                <div>
                  <p style={{ color: "#9ca3af", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 4px" }}>
                    Token
                  </p>
                  <p style={{ color: "#374151", fontSize: 14, fontWeight: 500, margin: 0 }}>#{credential.tokenId}</p>
                </div>
              )}
            </div>

            {/* OBG hex watermark */}
            <OBGHex size={52} opacity={0.12} />
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ width: "100%", maxWidth: 780, marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
        {linkedInUrl && (
          <a
            href={linkedInUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              flex: 1,
              minWidth: 180,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: "#0077B5",
              color: "white",
              fontWeight: 600,
              fontSize: 14,
              padding: "13px 20px",
              borderRadius: 8,
              textDecoration: "none",
            }}
          >
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            Add to LinkedIn
          </a>
        )}
        {(openSeaUrl || baseScanUrl) && (
          <a
            href={openSeaUrl ?? baseScanUrl ?? "#"}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: "white",
              color: "#374151",
              fontWeight: 600,
              fontSize: 14,
              padding: "13px 20px",
              borderRadius: 8,
              textDecoration: "none",
              border: "1px solid #e5e7eb",
            }}
          >
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
            </svg>
            View NFT
          </a>
        )}
        {baseScanUrl && (
          <a
            href={baseScanUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#9ca3af",
              fontSize: 13,
              padding: "13px 16px",
              borderRadius: 8,
              textDecoration: "none",
              border: "1px solid #e5e7eb",
              background: "white",
            }}
          >
            BaseScan →
          </a>
        )}
      </div>

      <p style={{ color: "#9ca3af", fontSize: 12, marginTop: 20 }}>
        {certUrl}
      </p>
    </div>
  );
}

function OBGHex({ size, opacity }: { size: number; opacity: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 1;

  const hex = (angle: number) => ({
    x: cx + r * Math.cos((angle * Math.PI) / 180),
    y: cy + r * Math.sin((angle * Math.PI) / 180),
  });

  const p = [0, 60, 120, 180, 240, 300].map(hex);
  const c = { x: cx, y: cy };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ opacity }}>
      <polygon points={`${p[4].x},${p[4].y} ${p[5].x},${p[5].y} ${p[0].x},${p[0].y} ${c.x},${c.y}`} fill="#2b5aab" />
      <polygon points={`${p[5].x},${p[5].y} ${p[0].x},${p[0].y} ${p[1].x},${p[1].y} ${c.x},${c.y}`} fill="#2bb8cc" />
      <polygon points={`${p[0].x},${p[0].y} ${p[1].x},${p[1].y} ${p[2].x},${p[2].y} ${c.x},${c.y}`} fill="#f5a623" />
      <polygon points={`${p[2].x},${p[2].y} ${p[3].x},${p[3].y} ${p[4].x},${p[4].y} ${c.x},${c.y}`} fill="#3bad6b" />
      <polygon points={`${p[1].x},${p[1].y} ${p[2].x},${p[2].y} ${c.x},${c.y}`} fill="#f5a623" opacity="0.6" />
      <polygon points={`${p[3].x},${p[3].y} ${p[4].x},${p[4].y} ${c.x},${c.y}`} fill="#3bad6b" opacity="0.6" />
    </svg>
  );
}

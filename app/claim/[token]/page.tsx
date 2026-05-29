"use client";

import { useState, useEffect, use } from "react";
import { toast } from "sonner";

type CredentialInfo = {
  id: string;
  studentName: string;
  courseName: string;
  issueDate: string;
  claimedAt: string | null;
  walletAddress: string | null;
  tokenId: string | null;
};

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "";
const LINKEDIN_ORG_ID = process.env.NEXT_PUBLIC_LINKEDIN_ORG_ID || "";

function buildLinkedInUrl(credential: CredentialInfo) {
  const issueDate = new Date(credential.issueDate);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: credential.courseName,
    organizationId: LINKEDIN_ORG_ID,
    issueYear: issueDate.getFullYear().toString(),
    issueMonth: (issueDate.getMonth() + 1).toString(),
    certUrl: `${APP_URL}/verify/${credential.id}`,
    certId: credential.id,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

export default function ClaimPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [credential, setCredential] = useState<CredentialInfo | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/claim/${token}`)
      .then((r) => {
        if (r.status === 404) { setNotFound(true); return null; }
        return r.json();
      })
      .then((data) => {
        if (!data) return;
        setCredential(data.credential);
        if (data.credential.claimedAt) setClaimed(true);
      });
  }, [token]);

  async function connectWallet() {
    if (typeof window.ethereum === "undefined") {
      toast.error("No wallet detected. Install MetaMask or Coinbase Wallet.");
      return;
    }
    try {
      const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
      setWalletAddress(accounts[0]);
      toast.success("Wallet connected!");
    } catch {
      toast.error("Wallet connection cancelled");
    }
  }

  async function claimNFT() {
    if (!walletAddress) return;
    setClaiming(true);
    try {
      const res = await fetch(`/api/claim/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || "Minting failed"); return; }
      setTxHash(data.txHash);
      setClaimed(true);
      if (credential) setCredential({ ...credential, tokenId: data.tokenId, walletAddress });
      toast.success("Credential minted on Base blockchain.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setClaiming(false);
    }
  }

  const s = {
    page: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 50%, #0f1a2e 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 24px",
      fontFamily: "'Inter', system-ui, sans-serif",
    } as React.CSSProperties,
  };

  if (notFound) {
    return (
      <div style={s.page}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 48, marginBottom: 16 }}>—</p>
          <h2 style={{ color: "white", fontSize: 22, fontWeight: 600, marginBottom: 8 }}>Link not found</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 15 }}>This claim link is invalid or has expired. Contact OBG for help.</p>
        </div>
      </div>
    );
  }

  if (!credential) {
    return (
      <div style={s.page}>
        <div style={{ display: "flex", gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: "50%", background: "rgba(255,255,255,0.3)",
              animation: "pulse 1.4s ease-in-out infinite",
              animationDelay: `${i * 0.2}s`,
            }} />
          ))}
        </div>
      </div>
    );
  }

  const issueDate = new Date(credential.issueDate).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  const wallet = credential.walletAddress || walletAddress || "";

  return (
    <div style={s.page}>
      <div style={{ width: "100%", maxWidth: 480 }}>

        {/* Status pill */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}>
          {claimed ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 100, padding: "6px 16px" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399" }} />
              <span style={{ color: "#34d399", fontSize: 13, fontWeight: 500, letterSpacing: "0.03em" }}>Minted on Base Blockchain</span>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 100, padding: "6px 16px" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "rgba(255,255,255,0.4)" }} />
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, letterSpacing: "0.03em" }}>Oregon Blockchain Group</span>
            </div>
          )}
        </div>

        {/* Heading */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <h1 style={{ color: "white", fontSize: 36, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 10px" }}>
            {claimed ? "Credential Claimed" : `Hey, ${credential.studentName.split(" ")[0]}`}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 16, margin: 0 }}>
            {claimed
              ? "Your credential is permanently recorded on-chain."
              : "You've earned a verifiable credential. Claim it to your wallet."}
          </p>
        </div>

        {/* Certificate preview card */}
        <div style={{
          background: "#111827",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 16,
          overflow: "hidden",
          marginBottom: 20,
          position: "relative",
        }}>
          {/* Top accent */}
          <div style={{ height: 3, background: "linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)" }} />

          <div style={{ padding: "24px 28px" }}>
            {/* Course name */}
            <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", margin: "0 0 6px" }}>
              Credential
            </p>
            <p style={{ color: "white", fontSize: 20, fontWeight: 600, margin: "0 0 24px", letterSpacing: "-0.01em" }}>
              {credential.courseName}
            </p>

            {/* Divider */}
            <div style={{ height: 1, background: "rgba(255,255,255,0.06)", marginBottom: 20 }} />

            {/* Details */}
            {[
              { label: "Recipient", value: credential.studentName, bold: true },
              { label: "Issued", value: issueDate },
              { label: "Issuer", value: "Oregon Blockchain Group" },
              ...(claimed && credential.tokenId ? [{ label: "Token ID", value: `#${credential.tokenId}`, mono: true }] : []),
              ...(claimed && wallet ? [{ label: "Wallet", value: `${wallet.slice(0, 6)}...${wallet.slice(-4)}`, mono: true }] : []),
            ].map(({ label, value, bold, mono }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>{label}</span>
                <span style={{
                  color: bold ? "white" : "rgba(255,255,255,0.7)",
                  fontSize: mono ? 12 : 13,
                  fontWeight: bold ? 600 : 400,
                  fontFamily: mono ? "monospace" : "inherit",
                }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        {claimed ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <a
              href={`/verify/${credential.id}`}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                background: "white", color: "#1a1a2e", fontWeight: 700, fontSize: 15,
                padding: "14px 20px", borderRadius: 12, textDecoration: "none",
                letterSpacing: "-0.01em",
              }}
            >
              View Certificate
            </a>
            <a
              href={buildLinkedInUrl(credential)}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                background: "#0077B5", color: "white", fontWeight: 600, fontSize: 14,
                padding: "13px 20px", borderRadius: 12, textDecoration: "none",
              }}
            >
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              Add to LinkedIn
            </a>
            {txHash && (
              <a
                href={`https://basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "rgba(255,255,255,0.3)", fontSize: 13, padding: "10px",
                  textDecoration: "none", borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                View on BaseScan →
              </a>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {!walletAddress ? (
              <>
                <button
                  onClick={connectWallet}
                  style={{
                    background: "white", color: "#1a1a2e", fontWeight: 700, fontSize: 15,
                    padding: "14px 20px", borderRadius: 12, border: "none", cursor: "pointer",
                    letterSpacing: "-0.01em", width: "100%",
                  }}
                >
                  Connect Wallet to Claim
                </button>
                <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 12, textAlign: "center", margin: "4px 0 0" }}>
                  No gas fees — OBG covers minting costs ·{" "}
                  <a href="https://metamask.io" target="_blank" rel="noreferrer" style={{ color: "rgba(255,255,255,0.35)" }}>MetaMask</a>
                  {" · "}
                  <a href="https://www.coinbase.com/wallet" target="_blank" rel="noreferrer" style={{ color: "rgba(255,255,255,0.35)" }}>Coinbase Wallet</a>
                </p>
              </>
            ) : (
              <>
                <div style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)",
                  borderRadius: 10, padding: "12px 16px",
                }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399", flexShrink: 0 }} />
                  <span style={{ color: "#34d399", fontSize: 13 }}>
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </span>
                </div>
                <button
                  onClick={claimNFT}
                  disabled={claiming}
                  style={{
                    background: claiming ? "rgba(255,255,255,0.1)" : "white",
                    color: claiming ? "rgba(255,255,255,0.4)" : "#1a1a2e",
                    fontWeight: 700, fontSize: 15,
                    padding: "14px 20px", borderRadius: 12, border: "none",
                    cursor: claiming ? "not-allowed" : "pointer",
                    letterSpacing: "-0.01em", width: "100%",
                    transition: "all 0.15s",
                  }}
                >
                  {claiming ? "Minting on Base..." : "Mint My Credential NFT"}
                </button>
                <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 12, textAlign: "center", margin: "2px 0 0" }}>
                  Free for you — OBG pays the gas fee
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export function buildTokenMetadata(params: {
  credentialId: string;
  studentName: string;
  courseName: string;
  issueDate: Date;
}) {
  const issueDateStr = params.issueDate.toISOString().split("T")[0];

  return {
    name: `${params.courseName} — ${params.studentName}`,
    description: `This credential certifies that ${params.studentName} successfully completed ${params.courseName} as issued by Oregon Blockchain Group.`,
    image: `${APP_URL}/api/og/${params.credentialId}`,
    external_url: `${APP_URL}/verify/${params.credentialId}`,
    attributes: [
      { trait_type: "Course", value: params.courseName },
      { trait_type: "Recipient", value: params.studentName },
      { trait_type: "Issue Date", value: issueDateStr },
      { trait_type: "Issuer", value: "Oregon Blockchain Group" },
      { trait_type: "Credential Type", value: "Education Certificate" },
    ],
  };
}

// Upload metadata to Pinata IPFS
export async function uploadMetadataToIPFS(metadata: object): Promise<string> {
  const PINATA_API_KEY = process.env.PINATA_API_KEY;
  const PINATA_SECRET = process.env.PINATA_SECRET_KEY;

  if (!PINATA_API_KEY || !PINATA_SECRET) {
    // Fall back to a data URI for local dev
    const json = JSON.stringify(metadata);
    const base64 = Buffer.from(json).toString("base64");
    return `data:application/json;base64,${base64}`;
  }

  const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      pinata_api_key: PINATA_API_KEY,
      pinata_secret_api_key: PINATA_SECRET,
    },
    body: JSON.stringify({ pinataContent: metadata }),
  });

  if (!res.ok) throw new Error("Failed to upload metadata to IPFS");
  const data = await res.json();
  return `ipfs://${data.IpfsHash}`;
}

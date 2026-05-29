import { createWalletClient, createPublicClient, http, parseAbi, parseEventLogs } from "viem";
import { base, baseSepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const isTestnet = process.env.NODE_ENV !== "production";
const chain = isTestnet ? baseSepolia : base;
const rpcUrl = isTestnet
  ? process.env.BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org"
  : process.env.BASE_RPC_URL || "https://mainnet.base.org";

const CONTRACT_ABI = parseAbi([
  "function mintCredential(address recipient, string calldata tokenURI_, string calldata studentName, string calldata courseName, string calldata credentialId) external returns (uint256)",
  "event CredentialMinted(uint256 indexed tokenId, address indexed recipient, string credentialId, string studentName)",
]);

export async function mintCredentialNFT(params: {
  recipientAddress: `0x${string}`;
  studentName: string;
  courseName: string;
  credentialId: string;
  tokenURI: string;
}): Promise<{ tokenId: string; txHash: string }> {
  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;

  if (!privateKey) throw new Error("DEPLOYER_PRIVATE_KEY not set");
  if (!contractAddress) throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS not set");

  const account = privateKeyToAccount(`0x${privateKey.replace(/^0x/, "")}`);

  const walletClient = createWalletClient({ account, chain, transport: http(rpcUrl) });
  const publicClient = createPublicClient({ chain, transport: http(rpcUrl) });

  const txHash = await walletClient.writeContract({
    address: contractAddress,
    abi: CONTRACT_ABI,
    functionName: "mintCredential",
    args: [
      params.recipientAddress,
      params.tokenURI,
      params.studentName,
      params.courseName,
      params.credentialId,
    ],
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

  // Parse tokenId from CredentialMinted event
  const events = parseEventLogs({ abi: CONTRACT_ABI, logs: receipt.logs });
  const mintedEvent = events.find((e) => e.eventName === "CredentialMinted");
  const tokenId = mintedEvent
    ? (mintedEvent.args as { tokenId: bigint }).tokenId.toString()
    : receipt.logs[0]?.topics[3]
      ? BigInt(receipt.logs[0].topics[3]).toString()
      : "1";

  return { tokenId, txHash };
}

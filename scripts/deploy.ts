/**
 * Deploy script using viem directly (no Hardhat runtime needed).
 * Run via: npx tsx scripts/deploy.ts [--mainnet]
 */
import { createWalletClient, createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";
import { readFileSync } from "fs";
import "dotenv/config";

const isMainnet = process.argv.includes("--mainnet");
const chain = isMainnet ? base : baseSepolia;
const rpcUrl = isMainnet
  ? (process.env.BASE_RPC_URL ?? "https://mainnet.base.org")
  : (process.env.BASE_SEPOLIA_RPC_URL ?? "https://sepolia.base.org");

const artifact = JSON.parse(
  readFileSync("./artifacts/contracts/OBGCredential.sol/OBGCredential.json", "utf-8")
);

async function main() {
  const pk = process.env.DEPLOYER_PRIVATE_KEY;
  if (!pk) throw new Error("DEPLOYER_PRIVATE_KEY not set in .env");

  const account = privateKeyToAccount(pk as `0x${string}`);
  const transport = http(rpcUrl);

  const wallet = createWalletClient({ account, chain, transport });
  const pub = createPublicClient({ chain, transport });

  const balance = await pub.getBalance({ address: account.address });
  console.log("Deploying with:", account.address);
  console.log("Balance:", (Number(balance) / 1e18).toFixed(6), "ETH");
  console.log("Network:", isMainnet ? "Base Mainnet" : "Base Sepolia");

  const hash = await wallet.deployContract({
    abi: artifact.abi,
    bytecode: artifact.bytecode as `0x${string}`,
    args: [],
  });

  console.log("\nDeploy tx:", hash);
  const receipt = await pub.waitForTransactionReceipt({ hash });

  console.log("\nOBGCredential deployed to:", receipt.contractAddress);
  console.log("\nAdd to .env:");
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS="${receipt.contractAddress}"`);
}

main().catch((e) => { console.error(e); process.exit(1); });

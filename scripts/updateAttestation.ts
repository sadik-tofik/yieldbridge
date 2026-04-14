import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  
  const ATTESTATION_ADDRESS = process.env.NEXT_PUBLIC_MMF_TOKEN_ADDRESS!;
  const abi = [
    "function publishAttestation(uint256 totalNavUsdt, uint256 totalVaultDeposits, bytes32 documentHash, string calldata documentUri) external",
  ];
  
  const registry = new ethers.Contract(ATTESTATION_ADDRESS, abi, deployer);
  
  // Real values: NAV = $70,000 USDT (6 decimals), vault deposits = $66,675 USDT
  const totalNav      = ethers.parseUnits("70000", 6);   // $70K NAV (overcollateralised)
  const vaultDeposits = ethers.parseUnits("66675", 6);   // ~$66.7K deposited
  const docHash       = ethers.keccak256(ethers.toUtf8Bytes("YieldBridge-MMF-Attestation-v1"));
  const docUri        = "ipfs://QmYieldBridgeAttestationV1";

  console.log("Publishing attestation...");
  const tx = await registry.publishAttestation(totalNav, vaultDeposits, docHash, docUri);
  await tx.wait();
  console.log("✅ Attestation published!");
  console.log("  NAV:     $70,000 USDT");
  console.log("  Deposits: $66,675 USDT");
  console.log("  Ratio:    ~105% (overcollateralised)");
}

main().catch(console.error);

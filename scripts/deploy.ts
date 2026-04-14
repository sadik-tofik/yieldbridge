import { ethers } from "hardhat";
import * as fs from "fs";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying YieldBridge with account:", deployer.address);
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "HSK");

  // ── Config ────────────────────────────────────────────────────
  const USDT_ADDRESS      = process.env.USDT_ADDRESS      || "0x0000000000000000000000000000000000000000";
  const ORACLE_ADDRESS    = process.env.ORACLE_ADDRESS    || deployer.address; // use deployer as oracle initially
  const ATTESTER_ADDRESS  = process.env.ATTESTER_ADDRESS  || deployer.address;
  const YIELD_BPS         = 490;    // 4.90% APY
  const DEPOSIT_CAP       = ethers.parseUnits("10000000", 6); // 10M USDT cap
  const MIN_DEPOSIT       = ethers.parseUnits("1", 6);        // 1 USDT min
  const WITHDRAWAL_FEE    = 10;     // 0.10%

  // ── Deploy YieldBridgeVault ───────────────────────────────────
  console.log("\nDeploying YieldBridgeVault...");
  const Vault = await ethers.getContractFactory("YieldBridgeVault");
  const vault = await Vault.deploy(
    USDT_ADDRESS,
    ORACLE_ADDRESS,
    YIELD_BPS,
    DEPOSIT_CAP,
    MIN_DEPOSIT,
    WITHDRAWAL_FEE,
  );
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("YieldBridgeVault deployed to:", vaultAddress);

  // ── Deploy RWAAttestationRegistry ────────────────────────────
  console.log("\nDeploying RWAAttestationRegistry...");
  const Registry = await ethers.getContractFactory("RWAAttestationRegistry");
  const registry = await Registry.deploy(ATTESTER_ADDRESS);
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("RWAAttestationRegistry deployed to:", registryAddress);

  // ── Publish initial attestation ───────────────────────────────
  console.log("\nPublishing initial attestation...");
  await registry.publishAttestation(
    0,
    0,
    ethers.keccak256(ethers.toUtf8Bytes("GENESIS_ATTESTATION")),
    "ipfs://QmYieldBridgeGenesisProof",
  );
  console.log("Genesis attestation published.");

  // ── Save deployment addresses ─────────────────────────────────
  const deployment = {
    network:          (await ethers.provider.getNetwork()).name,
    chainId:          Number((await ethers.provider.getNetwork()).chainId),
    deployedAt:       new Date().toISOString(),
    deployer:         deployer.address,
    contracts: {
      YieldBridgeVault:       vaultAddress,
      RWAAttestationRegistry: registryAddress,
    },
    config: {
      usdtAddress:   USDT_ADDRESS,
      oracleAddress: ORACLE_ADDRESS,
      yieldBps:      YIELD_BPS,
      depositCap:    DEPOSIT_CAP.toString(),
      minDeposit:    MIN_DEPOSIT.toString(),
      withdrawalFee: WITHDRAWAL_FEE,
    },
  };

  fs.writeFileSync(
    `deployments/${deployment.chainId}.json`,
    JSON.stringify(deployment, null, 2),
  );

  console.log("\n✅ Deployment complete!");
  console.log("────────────────────────────────────────");
  console.log("YieldBridgeVault:      ", vaultAddress);
  console.log("RWAAttestationRegistry:", registryAddress);
  console.log("────────────────────────────────────────");
  console.log("\nNext steps:");
  console.log("1. Update .env with the contract addresses above");
  console.log("2. Fund the vault with USDT for testing");
  console.log("3. Call updateExchangeRate() from the oracle wallet daily");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

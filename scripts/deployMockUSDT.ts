import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying MockUSDT with:", deployer.address);

  const MockUSDT = await ethers.getContractFactory("MockUSDT");
  const usdt = await MockUSDT.deploy();
  await usdt.waitForDeployment();

  const address = await usdt.getAddress();
  console.log("✅ MockUSDT deployed to:", address);
  console.log("\nAdd to .env.local:");
  console.log(`NEXT_PUBLIC_USDT_ADDRESS=${address}`);
  console.log(`USDT_ADDRESS=${address}`);
}

main().catch(console.error);

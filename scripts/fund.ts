import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  const receiver = process.env.RECEIVER;

  if (!receiver || !ethers.isAddress(receiver)) {
    console.log("Error: Please provide a valid receiver address via the RECEIVER env var.");
    console.log("Example: RECEIVER=0x... npx hardhat run scripts/fund.ts --network hashkeyTestnet");
    process.exit(1);
  }

  console.log("Deployer:", deployer.address);
  console.log("Deployer Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "HSK");

  const amount = ethers.parseEther("0.05");
  
  console.log(`\nSending ${ethers.formatEther(amount)} HSK to ${receiver}...`);
  
  const tx = await deployer.sendTransaction({
    to: receiver,
    value: amount,
  });

  await tx.wait();
  console.log("✅ Gas sent successfully!");
  console.log("New balance of receiver:", ethers.formatEther(await ethers.provider.getBalance(receiver)), "HSK");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

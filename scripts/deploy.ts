// scripts/deploy.ts
import hre from "hardhat";
const { ethers } = hre;

const main = async () => {
  console.log("Deploying contracts...");
  const Factory = await ethers.getContractFactory("Library");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();                          // v6
  console.log("Library deployed to:", await contract.getAddress()); // v6
  console.log("Contracts deployed successfully!");
};

main().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});

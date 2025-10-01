// hardhat.config.ts
import type { HardhatUserConfig } from "hardhat/config";
import "dotenv/config";

// Import plugin VALUES (Hardhat v3 style)
import hardhatEthers from "@nomicfoundation/hardhat-ethers";
import hardhatVerify from "@nomicfoundation/hardhat-verify";
import hardhatEthersChaiMatchers from "@nomicfoundation/hardhat-ethers-chai-matchers";
// (Optional) If you also want viem toolbox, include it too:
import hardhatToolboxViem from "@nomicfoundation/hardhat-toolbox-viem";

const config: HardhatUserConfig = {
  plugins: [
    hardhatEthers,
    hardhatVerify,
    hardhatEthersChaiMatchers,
    hardhatToolboxViem, // optional
  ],
  solidity: {
    version: "0.8.28",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    sepolia: {
      type: "http",
      url: process.env.SEPOLIA_RPC_URL!,
      accounts: [process.env.SEPOLIA_PRIVATE_KEY!],
    },
  },
  verify: {
    etherscan: {
      apiKey: process.env.ETHERSCAN_API_KEY!,
    },
  },
};

export default config;

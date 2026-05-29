import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";

const DEPLOYER_PK = process.env.DEPLOYER_PK || "";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    hardhat: {},
    opn: {
      url: process.env.OPN_RPC_URL || "https://testnet-rpc2.iopn.tech",
      chainId: 984,
      accounts: DEPLOYER_PK ? [DEPLOYER_PK] : [],
    },
  },
  etherscan: {
    apiKey: { opn: process.env.OPN_EXPLORER_API_KEY || "" },
    customChains: [
      {
        network: "opn",
        chainId: 984,
        urls: {
          apiURL: process.env.OPN_EXPLORER_API_URL || "https://testnet.iopn.tech/api",
          browserURL: "https://testnet.iopn.tech",
        },
      },
    ],
  },
};

export default config;

import { defineChain } from "viem";

export const opnChain = defineChain({
  id: 984,
  name: "OPN Chain",
  nativeCurrency: { name: "IOPN", symbol: "IOPN", decimals: 18 },
  rpcUrls: { default: { http: ["https://testnet-rpc2.iopn.tech"] } },
  blockExplorers: { default: { name: "OPN Explorer", url: "https://testnet.iopn.tech" } },
  testnet: true,
});

export const vaultGuardAddress = (process.env.NEXT_PUBLIC_VAULTGUARD_ADDRESS || "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const vaultGuardAbi = [
  { type: "function", name: "createVault", stateMutability: "nonpayable", inputs: [{ name: "name", type: "string" }, { name: "goalAmount", type: "uint256" }, { name: "unlockTime", type: "uint256" }], outputs: [{ name: "vaultId", type: "uint256" }] },
  { type: "function", name: "deposit", stateMutability: "payable", inputs: [{ name: "vaultId", type: "uint256" }], outputs: [] },
  { type: "function", name: "withdraw", stateMutability: "nonpayable", inputs: [{ name: "vaultId", type: "uint256" }], outputs: [] },
  { type: "function", name: "emergencyWithdraw", stateMutability: "nonpayable", inputs: [{ name: "vaultId", type: "uint256" }], outputs: [] },
  { type: "function", name: "getUserVaults", stateMutability: "view", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "tuple[]", components: [{ name: "id", type: "uint256" }, { name: "owner", type: "address" }, { name: "name", type: "string" }, { name: "goalAmount", type: "uint256" }, { name: "balance", type: "uint256" }, { name: "createdAt", type: "uint256" }, { name: "unlockTime", type: "uint256" }, { name: "withdrawn", type: "bool" }, { name: "emergencyClosed", type: "bool" }] }] },
  { type: "function", name: "totalLocked", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "totalVaults", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

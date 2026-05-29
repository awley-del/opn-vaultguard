"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { opnChain } from "./contract";

export const wagmiConfig = getDefaultConfig({
  appName: "OPN VaultGuard",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-project-id",
  chains: [opnChain],
  ssr: true,
});

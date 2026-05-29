const hre = require("hardhat");
const { ethers, network } = hre;

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);

  console.log("Deploying OPNVaultGuard");
  console.log("Network:", network.name, "chainId:", (await ethers.provider.getNetwork()).chainId.toString());
  console.log("Deployer:", deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "IOPN");

  const Factory = await ethers.getContractFactory("OPNVaultGuard");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const tx = contract.deploymentTransaction();
  console.log("Contract:", address);
  console.log("Deploy tx:", tx?.hash || "unknown");
  console.log("Explorer:", `https://testnet.iopn.tech/address/${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

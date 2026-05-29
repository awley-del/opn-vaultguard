const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("OPNVaultGuard", function () {
  async function deployFixture() {
    const [owner, other] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("OPNVaultGuard");
    const vault = await Factory.deploy();
    await vault.waitForDeployment();
    return { vault, owner, other };
  }

  it("creates, deposits, and returns user vaults", async function () {
    const { vault, owner } = await deployFixture();
    const now = (await ethers.provider.getBlock("latest")).timestamp;
    await expect(vault.createVault("Builder Fund", ethers.parseEther("10"), now + 86400))
      .to.emit(vault, "VaultCreated")
      .withArgs(1, owner.address, "Builder Fund", ethers.parseEther("10"), now + 86400);

    await expect(vault.deposit(1, { value: ethers.parseEther("1") }))
      .to.emit(vault, "Deposited");

    const vaults = await vault.getUserVaults(owner.address);
    expect(vaults.length).to.equal(1);
    expect(vaults[0].balance).to.equal(ethers.parseEther("1"));
  });

  it("blocks normal withdrawal before unlock", async function () {
    const { vault } = await deployFixture();
    const now = (await ethers.provider.getBlock("latest")).timestamp;
    await vault.createVault("Locked", ethers.parseEther("2"), now + 86400);
    await vault.deposit(1, { value: ethers.parseEther("1") });
    await expect(vault.withdraw(1)).to.be.revertedWith("VAULT_LOCKED");
  });

  it("allows emergency withdraw", async function () {
    const { vault } = await deployFixture();
    const now = (await ethers.provider.getBlock("latest")).timestamp;
    await vault.createVault("Emergency", ethers.parseEther("2"), now + 86400);
    await vault.deposit(1, { value: ethers.parseEther("1") });
    await expect(vault.emergencyWithdraw(1)).to.emit(vault, "EmergencyWithdrawn");
    expect(await vault.totalLocked()).to.equal(0);
  });
});

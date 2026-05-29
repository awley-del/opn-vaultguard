// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title OPNVaultGuard
/// @notice Goal-based native IOPN savings vaults for OPN Chain.
contract OPNVaultGuard {
    struct Vault {
        uint256 id;
        address owner;
        string name;
        uint256 goalAmount;
        uint256 balance;
        uint256 createdAt;
        uint256 unlockTime;
        bool withdrawn;
        bool emergencyClosed;
    }

    uint256 public constant EMERGENCY_PENALTY_BPS = 100; // 1% recorded as penalty metric
    uint256 public nextVaultId = 1;
    uint256 public totalLocked;
    uint256 public totalVaults;

    mapping(uint256 => Vault) private vaults;
    mapping(address => uint256[]) private userVaultIds;

    event VaultCreated(uint256 indexed vaultId, address indexed owner, string name, uint256 goalAmount, uint256 unlockTime);
    event Deposited(uint256 indexed vaultId, address indexed owner, uint256 amount, uint256 newBalance);
    event Withdrawn(uint256 indexed vaultId, address indexed owner, uint256 amount);
    event EmergencyWithdrawn(uint256 indexed vaultId, address indexed owner, uint256 amount, uint256 penaltyMetric);

    modifier onlyOwner(uint256 vaultId) {
        require(vaults[vaultId].owner == msg.sender, "NOT_VAULT_OWNER");
        _;
    }

    modifier activeVault(uint256 vaultId) {
        require(vaults[vaultId].owner != address(0), "VAULT_NOT_FOUND");
        require(!vaults[vaultId].withdrawn && !vaults[vaultId].emergencyClosed, "VAULT_CLOSED");
        _;
    }

    function createVault(string calldata name, uint256 goalAmount, uint256 unlockTime) external returns (uint256 vaultId) {
        require(bytes(name).length > 0 && bytes(name).length <= 64, "INVALID_NAME");
        require(goalAmount > 0, "INVALID_GOAL");
        require(unlockTime > block.timestamp, "INVALID_UNLOCK_TIME");

        vaultId = nextVaultId++;
        vaults[vaultId] = Vault({
            id: vaultId,
            owner: msg.sender,
            name: name,
            goalAmount: goalAmount,
            balance: 0,
            createdAt: block.timestamp,
            unlockTime: unlockTime,
            withdrawn: false,
            emergencyClosed: false
        });
        userVaultIds[msg.sender].push(vaultId);
        totalVaults += 1;

        emit VaultCreated(vaultId, msg.sender, name, goalAmount, unlockTime);
    }

    function deposit(uint256 vaultId) external payable activeVault(vaultId) {
        require(msg.value > 0, "ZERO_DEPOSIT");
        Vault storage v = vaults[vaultId];
        v.balance += msg.value;
        totalLocked += msg.value;
        emit Deposited(vaultId, v.owner, msg.value, v.balance);
    }

    function withdraw(uint256 vaultId) external onlyOwner(vaultId) activeVault(vaultId) {
        Vault storage v = vaults[vaultId];
        require(block.timestamp >= v.unlockTime, "VAULT_LOCKED");
        uint256 amount = v.balance;
        require(amount > 0, "EMPTY_VAULT");
        v.balance = 0;
        v.withdrawn = true;
        totalLocked -= amount;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "TRANSFER_FAILED");
        emit Withdrawn(vaultId, msg.sender, amount);
    }

    function emergencyWithdraw(uint256 vaultId) external onlyOwner(vaultId) activeVault(vaultId) {
        Vault storage v = vaults[vaultId];
        uint256 amount = v.balance;
        require(amount > 0, "EMPTY_VAULT");
        uint256 penaltyMetric = (amount * EMERGENCY_PENALTY_BPS) / 10_000;
        v.balance = 0;
        v.emergencyClosed = true;
        totalLocked -= amount;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "TRANSFER_FAILED");
        emit EmergencyWithdrawn(vaultId, msg.sender, amount, penaltyMetric);
    }

    function getVault(uint256 vaultId) external view returns (Vault memory) {
        return vaults[vaultId];
    }

    function getUserVaultIds(address user) external view returns (uint256[] memory) {
        return userVaultIds[user];
    }

    function getUserVaults(address user) external view returns (Vault[] memory result) {
        uint256[] memory ids = userVaultIds[user];
        result = new Vault[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) result[i] = vaults[ids[i]];
    }
}

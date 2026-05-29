# OPN VaultGuard

A self-custodial DeFi savings vault built for **OPN Chain Season 1 — DeFi & Open Finance**.

OPN VaultGuard lets users create goal-based vaults, deposit native `IOPN`, track savings progress, and withdraw after an unlock date. The product is intentionally simple, but the OPN Chain integration is load-bearing: vault creation, deposits, withdrawals, reads, and explorer-linked transaction flows all happen on-chain.

## Network

- Chain: OPN Chain
- Chain ID: `984`
- RPC: `https://testnet-rpc2.iopn.tech`
- Explorer: `https://testnet.iopn.tech`
- Native symbol: `IOPN`

## Deployment

- Contract: `0xe1D9598Dd692c8a2a773B883616a79E4DeD40Dd9`
- Deploy tx: `0x75c224d40b4c46df078cd73ff5bfcb8e36e20a113f4492cccd91b62245b9a74b`
- Explorer: `https://testnet.iopn.tech/address/0xe1D9598Dd692c8a2a773B883616a79E4DeD40Dd9`
- Status: success on OPN Chain, block `17490938`

## Features

- Connect wallet with RainbowKit + wagmi
- Add/switch to OPN Chain testnet
- Create savings vaults with name, goal amount, and unlock date
- Deposit native `IOPN` into any active vault
- Withdraw after unlock time
- Emergency withdraw with explicit event trail
- Dashboard stats: total vaults, total locked, user active vaults
- Explorer links for contract and latest transaction

## Screenshots

### Live dApp

![OPN VaultGuard demo](public/screenshots/opn-vaultguard-demo.png)

### OPN Chain contract page

![OPN VaultGuard contract on OPN Explorer](public/screenshots/opn-vaultguard-contract.png)

## Smart Contract

`contracts/OPNVaultGuard.sol`

Core functions:

- `createVault(name, goalAmount, unlockTime)`
- `deposit(vaultId)` payable native IOPN
- `withdraw(vaultId)` after unlock
- `emergencyWithdraw(vaultId)`
- `getUserVaults(address)`

Events:

- `VaultCreated`
- `Deposited`
- `Withdrawn`
- `EmergencyWithdrawn`

## Tech Stack

- Solidity `0.8.24`
- Hardhat
- Next.js App Router
- Tailwind CSS
- viem + wagmi
- RainbowKit

## Local Setup

```bash
npm install
cp .env.example .env
npm run compile
npm test
npm run dev
```

Open `http://localhost:3000`.

## Deploy Contract to OPN Chain

Create `.env`:

```env
OPN_RPC_URL=https://testnet-rpc2.iopn.tech
DEPLOYER_PK=your_deployer_wallet_secret_without_0x
NEXT_PUBLIC_VAULTGUARD_ADDRESS=0x0000000000000000000000000000000000000000
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

Deploy:

```bash
npm run deploy:opn
```

After deployment, set:

```env
NEXT_PUBLIC_VAULTGUARD_ADDRESS=<deployed_contract_address>
```

Then rebuild/redeploy frontend.

## Submission Copy

**Title:** OPN VaultGuard

**Short description:** A self-custodial DeFi savings vault on OPN Chain that lets users create goal-based vaults, deposit native IOPN, track progress, and withdraw after unlock conditions are met.

**Long description:** OPN VaultGuard is an open finance primitive built directly on OPN Chain. It enables users to create personal savings vaults with target amounts and unlock dates, deposit native IOPN, track vault health, and withdraw funds once the vault matures. The project demonstrates load-bearing OPN Chain integration through deployed smart contracts, wallet interaction, transaction history, and explorer-linked activity.

## Security Notes

- MVP contract is intentionally compact for hackathon review.
- Emergency withdraw returns funds and records a penalty metric in events; it does not transfer penalty to a treasury.
- No oracle or yield strategy is used, reducing integration risk.
- Production versions should add audit coverage, richer access patterns, and optional goal templates.

## Roadmap

- Public vault templates for education, emergency funds, and builder grants
- Shared vaults for teams and group goals
- Optional achievement badges for completed savings goals
- Contract verification and hosted demo

## License

MIT

"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useMemo, useState } from "react";
import { formatEther, parseEther } from "viem";
import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { vaultGuardAbi, vaultGuardAddress } from "../lib/contract";

type Vault = {
  id: bigint;
  owner: `0x${string}`;
  name: string;
  goalAmount: bigint;
  balance: bigint;
  createdAt: bigint;
  unlockTime: bigint;
  withdrawn: boolean;
  emergencyClosed: boolean;
};

const explorer = "https://testnet.iopn.tech";

export default function Home() {
  const { address, isConnected } = useAccount();
  const { writeContract, isPending, data: txHash } = useWriteContract();
  const [name, setName] = useState("Builder Fund");
  const [goal, setGoal] = useState("10");
  const [days, setDays] = useState("30");
  const [depositVault, setDepositVault] = useState("1");
  const [depositAmount, setDepositAmount] = useState("1");

  const { data: totalLocked } = useReadContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "totalLocked" });
  const { data: totalVaults } = useReadContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "totalVaults" });
  const { data: userVaults } = useReadContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "getUserVaults", args: address ? [address] : undefined, query: { enabled: Boolean(address) } });

  const vaults = (userVaults || []) as Vault[];
  const activeVaults = useMemo(() => vaults.filter((v) => !v.withdrawn && !v.emergencyClosed), [vaults]);

  function createVault() {
    const unlockTime = BigInt(Math.floor(Date.now() / 1000) + Number(days || 1) * 86400);
    writeContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "createVault", args: [name, parseEther(goal || "0"), unlockTime] });
  }

  function deposit() {
    writeContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "deposit", args: [BigInt(depositVault || 0)], value: parseEther(depositAmount || "0") });
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <nav className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">OPN Chain DeFi</p>
          <h1 className="text-2xl font-semibold">OPN VaultGuard</h1>
        </div>
        <ConnectButton />
      </nav>

      <section className="grid gap-6 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">Native IOPN savings vaults • Chain ID 984</div>
          <h2 className="max-w-4xl text-5xl font-semibold leading-tight md:text-7xl">Goal-based DeFi vaults for open finance builders.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Create a self-custodial vault, deposit native IOPN, track progress, and withdraw after the unlock date. Every core action is a real OPN Chain transaction.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-slate-950" href="#app">Launch dApp</a>
            <a className="rounded-xl border border-slate-700 px-5 py-3 text-slate-200" href={`${explorer}/address/${vaultGuardAddress}`} target="_blank">View Contract</a>
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat label="Total Locked" value={`${totalLocked ? Number(formatEther(totalLocked as bigint)).toFixed(4) : "0"} IOPN`} />
            <Stat label="Total Vaults" value={`${totalVaults ?? 0}`} />
            <Stat label="Your Active Vaults" value={`${activeVaults.length}`} />
            <Stat label="Network" value="OPN Testnet" />
          </div>
        </div>
      </section>

      <section id="app" className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h3 className="text-2xl font-semibold">Create Vault</h3>
          <div className="mt-5 grid gap-4">
            <Input label="Vault name" value={name} onChange={setName} />
            <Input label="Goal amount (IOPN)" value={goal} onChange={setGoal} />
            <Input label="Lock period (days)" value={days} onChange={setDays} />
            <button disabled={!isConnected || isPending} onClick={createVault} className="rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-slate-950 disabled:opacity-40">Create on OPN Chain</button>
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h3 className="text-2xl font-semibold">Deposit IOPN</h3>
          <div className="mt-5 grid gap-4">
            <Input label="Vault ID" value={depositVault} onChange={setDepositVault} />
            <Input label="Amount (IOPN)" value={depositAmount} onChange={setDepositAmount} />
            <button disabled={!isConnected || isPending} onClick={deposit} className="rounded-xl bg-teal-300 px-5 py-3 font-semibold text-slate-950 disabled:opacity-40">Deposit Native IOPN</button>
            {txHash && <a className="text-sm text-cyan-200 underline" href={`${explorer}/tx/${txHash}`} target="_blank">Latest transaction: {txHash.slice(0, 10)}...</a>}
          </div>
        </div>
      </section>

      <section className="mt-6 glass rounded-3xl p-6">
        <h3 className="text-2xl font-semibold">Your Vaults</h3>
        <div className="mt-5 grid gap-4">
          {vaults.length === 0 && <p className="text-slate-400">Connect wallet and create your first OPN vault.</p>}
          {vaults.map((v) => {
            const progress = Math.min(100, Number((v.balance * 100n) / (v.goalAmount || 1n)));
            const unlocked = Number(v.unlockTime) * 1000 <= Date.now();
            return (
              <div key={String(v.id)} className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-lg font-semibold">#{String(v.id)} {v.name}</p><p className="text-sm text-slate-400">Unlock: {new Date(Number(v.unlockTime) * 1000).toLocaleString()}</p></div>
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">{unlocked ? "Unlocked" : "Locked"}</span>
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-cyan-300" style={{ width: `${progress}%` }} /></div>
                <p className="mt-2 text-sm text-slate-300">{formatEther(v.balance)} / {formatEther(v.goalAmount)} IOPN</p>
                <div className="mt-4 flex gap-3">
                  <button disabled={isPending || !unlocked} onClick={() => writeContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "withdraw", args: [v.id] })} className="rounded-lg border border-slate-700 px-4 py-2 disabled:opacity-40">Withdraw</button>
                  <button disabled={isPending} onClick={() => writeContract({ address: vaultGuardAddress, abi: vaultGuardAbi, functionName: "emergencyWithdraw", args: [v.id] })} className="rounded-lg border border-red-400/40 px-4 py-2 text-red-200 disabled:opacity-40">Emergency</button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-5"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) { return <label className="grid gap-2 text-sm text-slate-300">{label}<input className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-100 outline-none ring-cyan-300/40 focus:ring-2" value={value} onChange={(e) => onChange(e.target.value)} /></label>; }

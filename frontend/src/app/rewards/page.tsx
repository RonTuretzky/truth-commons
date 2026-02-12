"use client";

import { useState } from "react";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther } from "viem";
import { WHISTLEBLOWER_VAULT_ADDRESS, WHISTLEBLOWER_VAULT_ABI, CATEGORIES } from "@/lib/contracts";

export default function RewardsPage() {
  const [depositCategory, setDepositCategory] = useState(0);
  const [depositAmount, setDepositAmount] = useState("");
  const [claimPoolId, setClaimPoolId] = useState("");

  const { data: nextPoolId } = useReadContract({
    address: WHISTLEBLOWER_VAULT_ADDRESS,
    abi: WHISTLEBLOWER_VAULT_ABI,
    functionName: "nextPoolId",
  });

  const { writeContract: deposit, data: depositTx, isPending: depositPending } = useWriteContract();
  const { isSuccess: depositSuccess } = useWaitForTransactionReceipt({ hash: depositTx });

  const poolCount = Number(nextPoolId || 0);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Whistleblower Rewards</h1>
        <p className="text-gray-400 mt-2">
          Deposit rewards for specific evidence categories. Whistleblowers can claim anonymously using merkle proofs.
        </p>
      </div>

      {/* Deposit */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-semibold">Deposit Reward</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-500 mb-1">Category</label>
            <select
              value={depositCategory}
              onChange={(e) => setDepositCategory(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c, i) => (
                <option key={c} value={i}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Amount (ETH)</label>
            <input
              type="text"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
              placeholder="0.1"
            />
          </div>
        </div>
        <button
          onClick={() =>
            deposit({
              address: WHISTLEBLOWER_VAULT_ADDRESS,
              abi: WHISTLEBLOWER_VAULT_ABI,
              functionName: "depositReward",
              args: [depositCategory],
              value: parseEther(depositAmount || "0"),
            })
          }
          disabled={depositPending || !depositAmount}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white px-6 py-2 rounded-lg transition"
        >
          {depositPending ? "Confirming..." : "Deposit Reward"}
        </button>
        {depositSuccess && (
          <p className="text-sm text-emerald-400">✅ Reward deposited successfully!</p>
        )}
      </div>

      {/* Active Pools */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Reward Pools</h2>
        {poolCount === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-500">
            No reward pools yet.
          </div>
        ) : (
          Array.from({ length: poolCount }, (_, i) => (
            <PoolCard key={i} id={i} />
          )).reverse()
        )}
      </div>
    </div>
  );
}

function PoolCard({ id }: { id: number }) {
  const { data } = useReadContract({
    address: WHISTLEBLOWER_VAULT_ADDRESS,
    abi: WHISTLEBLOWER_VAULT_ABI,
    functionName: "pools",
    args: [BigInt(id)],
  });

  if (!data) return null;
  const [amount, category, , createdAt, active] = data as [bigint, number, string, bigint, boolean];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono text-gray-500">Pool #{id}</span>
          <span className={`text-xs px-2 py-0.5 rounded ${active ? "bg-emerald-950 text-emerald-400" : "bg-gray-800 text-gray-500"}`}>
            {active ? "Active" : "Claimed"}
          </span>
          <span className="text-xs text-gray-500">{CATEGORIES[category]}</span>
        </div>
        <div className="text-xs text-gray-500">
          Created: {new Date(Number(createdAt) * 1000).toLocaleDateString()}
        </div>
      </div>
      <div className="text-lg font-semibold text-emerald-400">
        {formatEther(amount)} ETH
      </div>
    </div>
  );
}

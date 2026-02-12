"use client";

import { useReadContract } from "wagmi";
import { TRUTH_REGISTRY_ADDRESS, TRUTH_REGISTRY_ABI, CATEGORIES, STATUSES } from "@/lib/contracts";
import Link from "next/link";

export default function EvidencePage() {
  const { data: nextId } = useReadContract({
    address: TRUTH_REGISTRY_ADDRESS,
    abi: TRUTH_REGISTRY_ABI,
    functionName: "nextId",
  });

  const count = Number(nextId || 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Published Evidence</h1>
        <p className="text-gray-400 mt-2">
          Browse cryptographically verified evidence on-chain. Each entry is backed by a TLS Notary proof.
        </p>
      </div>

      {count === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
          No evidence submitted yet. Be the first to{" "}
          <Link href="/submit" className="text-emerald-400 hover:underline">submit evidence</Link>.
        </div>
      ) : (
        <div className="space-y-4">
          {Array.from({ length: count }, (_, i) => (
            <EvidenceCard key={i} id={i} />
          )).reverse()}
        </div>
      )}
    </div>
  );
}

function EvidenceCard({ id }: { id: number }) {
  const { data } = useReadContract({
    address: TRUTH_REGISTRY_ADDRESS,
    abi: TRUTH_REGISTRY_ABI,
    functionName: "getEvidence",
    args: [BigInt(id)],
  });

  if (!data) return null;

  const evidence = data as {
    proofHash: string;
    category: number;
    redactedDescription: string;
    status: number;
    submittedAt: bigint;
    verifiedBy: string;
  };

  const statusColors: Record<number, string> = {
    0: "text-yellow-400 bg-yellow-950",
    1: "text-blue-400 bg-blue-950",
    2: "text-emerald-400 bg-emerald-950",
    3: "text-red-400 bg-red-950",
  };

  return (
    <Link href={`/evidence/${id}`}>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition cursor-pointer">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono text-gray-500">#{id}</span>
              <span className={`text-xs px-2 py-0.5 rounded ${statusColors[evidence.status] || ""}`}>
                {STATUSES[evidence.status] || "Unknown"}
              </span>
              <span className="text-xs text-gray-500">
                {CATEGORIES[evidence.category] || "Other"}
              </span>
            </div>
            <p className="text-sm text-gray-300">
              {evidence.redactedDescription || "[No description]"}
            </p>
          </div>
          <div className="text-xs text-gray-500">
            {new Date(Number(evidence.submittedAt) * 1000).toLocaleDateString()}
          </div>
        </div>
        <div className="mt-3 text-xs font-mono text-gray-600 truncate">
          Hash: {evidence.proofHash}
        </div>
      </div>
    </Link>
  );
}

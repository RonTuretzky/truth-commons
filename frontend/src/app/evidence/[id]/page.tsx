"use client";

import { useParams } from "next/navigation";
import { useReadContract } from "wagmi";
import { TRUTH_REGISTRY_ADDRESS, TRUTH_REGISTRY_ABI, CATEGORIES, STATUSES } from "@/lib/contracts";

export default function EvidenceDetailPage() {
  const params = useParams();
  const id = Number(params.id);

  const { data, isLoading } = useReadContract({
    address: TRUTH_REGISTRY_ADDRESS,
    abi: TRUTH_REGISTRY_ABI,
    functionName: "getEvidence",
    args: [BigInt(id)],
  });

  if (isLoading) {
    return <div className="text-center py-16 text-gray-500">Loading...</div>;
  }

  if (!data) {
    return <div className="text-center py-16 text-gray-500">Evidence not found</div>;
  }

  const evidence = data as {
    proofHash: string;
    category: number;
    redactedDescription: string;
    status: number;
    submittedAt: bigint;
    verifiedBy: string;
  };

  const statusColors: Record<number, string> = {
    0: "text-yellow-400",
    1: "text-blue-400",
    2: "text-emerald-400",
    3: "text-red-400",
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Evidence #{id}</h1>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="text-sm text-gray-500 mb-1">Status</div>
            <div className={`text-lg font-semibold ${statusColors[evidence.status]}`}>
              {STATUSES[evidence.status] || "Unknown"}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Category</div>
            <div className="text-lg">{CATEGORIES[evidence.category] || "Other"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Submitted</div>
            <div>{new Date(Number(evidence.submittedAt) * 1000).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Verified By</div>
            <div className="font-mono text-sm">
              {evidence.verifiedBy === "0x0000000000000000000000000000000000000000"
                ? "Not yet verified"
                : evidence.verifiedBy}
            </div>
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500 mb-1">Proof Hash</div>
          <div className="font-mono text-sm break-all bg-gray-800 p-3 rounded-lg">
            {evidence.proofHash}
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500 mb-1">Description</div>
          <div className="text-gray-300">
            {evidence.redactedDescription || "[No description provided]"}
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Verify This Evidence</h2>
        <p className="text-sm text-gray-400 mb-4">
          To verify this evidence, you need the original TLS Notary proof file. The SHA-256 hash
          of the proof file must match the on-chain proof hash shown above.
        </p>
        <div className="bg-gray-800 rounded-lg p-4 font-mono text-xs text-gray-400">
          sha256sum proof_file.tlsn<br />
          # Should match: {evidence.proofHash}
        </div>
      </div>

      <div className="text-center">
        <a
          href={`https://sepolia.etherscan.io/address/${TRUTH_REGISTRY_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 hover:underline text-sm"
        >
          View contract on Etherscan →
        </a>
      </div>
    </div>
  );
}

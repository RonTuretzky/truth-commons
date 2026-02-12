"use client";

import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import {
  TRUTH_REGISTRY_ADDRESS,
  TRUTH_REGISTRY_ABI,
  VERIFIER_REGISTRY_ADDRESS,
  VERIFIER_REGISTRY_ABI,
  CATEGORIES,
  STATUSES,
} from "@/lib/contracts";

export default function VerifyPage() {
  const { address } = useAccount();
  const [evidenceId, setEvidenceId] = useState("");

  const { data: isVerifier } = useReadContract({
    address: VERIFIER_REGISTRY_ADDRESS,
    abi: VERIFIER_REGISTRY_ABI,
    functionName: "isActiveVerifier",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: evidenceData } = useReadContract({
    address: TRUTH_REGISTRY_ADDRESS,
    abi: TRUTH_REGISTRY_ABI,
    functionName: "getEvidence",
    args: evidenceId ? [BigInt(evidenceId)] : undefined,
    query: { enabled: !!evidenceId },
  });

  const { writeContract: verify, data: verifyTx, isPending: verifyPending } = useWriteContract();
  const { writeContract: publish, data: publishTx, isPending: publishPending } = useWriteContract();
  const { isSuccess: verifySuccess } = useWaitForTransactionReceipt({ hash: verifyTx });
  const { isSuccess: publishSuccess } = useWaitForTransactionReceipt({ hash: publishTx });

  const evidence = evidenceData as {
    proofHash: string;
    category: number;
    redactedDescription: string;
    status: number;
    submittedAt: bigint;
    verifiedBy: string;
  } | undefined;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Verifier Dashboard</h1>
        <p className="text-gray-400 mt-2">Review and verify submitted evidence.</p>
      </div>

      {!address ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-500">
          Connect your wallet to access the verifier dashboard.
        </div>
      ) : !isVerifier ? (
        <div className="bg-yellow-950 border border-yellow-800 rounded-xl p-8 text-center text-yellow-300">
          Your address is not registered as a verifier. Contact the registry owner to be added.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-emerald-950 border border-emerald-800 rounded-lg p-4 text-emerald-300 text-sm">
            ✅ You are a registered verifier.
          </div>

          <div>
            <label className="block text-sm text-gray-500 mb-1">Evidence ID to review</label>
            <input
              type="number"
              value={evidenceId}
              onChange={(e) => setEvidenceId(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
              placeholder="Enter evidence ID..."
            />
          </div>

          {evidence && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Status: </span>
                  <span>{STATUSES[evidence.status]}</span>
                </div>
                <div>
                  <span className="text-gray-500">Category: </span>
                  <span>{CATEGORIES[evidence.category]}</span>
                </div>
              </div>
              <div className="text-sm">
                <span className="text-gray-500">Hash: </span>
                <span className="font-mono text-xs">{evidence.proofHash}</span>
              </div>
              <div className="text-sm text-gray-300">{evidence.redactedDescription}</div>

              <div className="flex gap-3">
                {evidence.status === 0 && (
                  <button
                    onClick={() =>
                      verify({
                        address: TRUTH_REGISTRY_ADDRESS,
                        abi: TRUTH_REGISTRY_ABI,
                        functionName: "verifyEvidence",
                        args: [BigInt(evidenceId)],
                      })
                    }
                    disabled={verifyPending}
                    className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm transition"
                  >
                    {verifyPending ? "Confirming..." : "Verify Evidence"}
                  </button>
                )}
                {evidence.status === 1 && (
                  <button
                    onClick={() =>
                      publish({
                        address: TRUTH_REGISTRY_ADDRESS,
                        abi: TRUTH_REGISTRY_ABI,
                        functionName: "publishEvidence",
                        args: [BigInt(evidenceId)],
                      })
                    }
                    disabled={publishPending}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm transition"
                  >
                    {publishPending ? "Confirming..." : "Publish Evidence"}
                  </button>
                )}
              </div>

              {verifySuccess && <p className="text-sm text-blue-400">✅ Evidence verified on-chain!</p>}
              {publishSuccess && <p className="text-sm text-emerald-400">✅ Evidence published!</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

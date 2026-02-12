"use client";

import { useState, useCallback } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { keccak256, toBytes } from "viem";
import { TRUTH_REGISTRY_ADDRESS, TRUTH_REGISTRY_ABI, CATEGORIES } from "@/lib/contracts";
import { parseTLSNProof, verifyTLSNProof, type TLSNProof } from "@/lib/tlsn";

type EvidenceType = "dm" | "email" | "social" | "financial";

const EVIDENCE_TYPES: { id: EvidenceType; label: string; icon: string; desc: string }[] = [
  { id: "dm", label: "Direct Messages", icon: "💬", desc: "Private messages from any platform" },
  { id: "email", label: "Email", icon: "📧", desc: "Email communications" },
  { id: "social", label: "Social Media Post", icon: "📱", desc: "Public or private social media content" },
  { id: "financial", label: "Financial Record", icon: "💰", desc: "Transaction records, invoices, etc." },
];

export default function SubmitPage() {
  const [step, setStep] = useState(1);
  const [evidenceType, setEvidenceType] = useState<EvidenceType | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [proof, setProof] = useState<TLSNProof | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [category, setCategory] = useState(0);
  const [description, setDescription] = useState("");
  const [verificationResult, setVerificationResult] = useState<string | null>(null);

  const { writeContract, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setParseError(null);

    const result = await parseTLSNProof(f);
    if (result.success && result.proof) {
      setProof(result.proof);
      const verification = await verifyTLSNProof(result.proof);
      setVerificationResult(verification.details);
      setStep(4);
    } else {
      setParseError(result.error || "Failed to parse proof file");
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!proof) return;

    const proofHash = proof.proofHash.startsWith("0x")
      ? (proof.proofHash as `0x${string}`)
      : keccak256(toBytes(proof.proofHash));

    writeContract({
      address: TRUTH_REGISTRY_ADDRESS,
      abi: TRUTH_REGISTRY_ABI,
      functionName: "submitEvidence",
      args: [proofHash, category, description],
    });
  }, [proof, category, description, writeContract]);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Submit Evidence</h1>
        <p className="text-gray-400 mt-2">
          All processing happens in your browser. Only the proof hash is sent to the blockchain.
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 text-sm">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                s <= step ? "bg-emerald-600 text-white" : "bg-gray-800 text-gray-500"
              }`}
            >
              {s}
            </div>
            {s < 5 && <div className={`w-8 h-0.5 ${s < step ? "bg-emerald-600" : "bg-gray-800"}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Select evidence type */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Step 1: Select Evidence Type</h2>
          <div className="grid grid-cols-2 gap-4">
            {EVIDENCE_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => { setEvidenceType(t.id); setStep(2); }}
                className={`bg-gray-900 border rounded-xl p-4 text-left hover:border-emerald-500 transition ${
                  evidenceType === t.id ? "border-emerald-500" : "border-gray-800"
                }`}
              >
                <div className="text-2xl mb-2">{t.icon}</div>
                <div className="font-medium">{t.label}</div>
                <div className="text-sm text-gray-400">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Instructions */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Step 2: Capture Proof with TLS Notary</h2>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
            <ol className="list-decimal list-inside space-y-3 text-gray-300">
              <li>
                Install the{" "}
                <a
                  href="https://github.com/tlsnotary/tlsn-extension"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline"
                >
                  TLS Notary Browser Extension
                </a>
              </li>
              <li>Navigate to the page containing the evidence you want to capture</li>
              <li>Click the TLS Notary extension icon and start a notarization session</li>
              <li>The extension will create a cryptographic proof of the page content</li>
              <li>Export the proof as a .tlsn or .json file</li>
            </ol>
            <div className="bg-yellow-950 border border-yellow-800 rounded-lg p-4 text-sm text-yellow-300">
              ⚠️ <strong>Safety Tips:</strong> Use a VPN or Tor. Close other browser tabs.
              Do not capture proofs on a shared/work computer.
            </div>
          </div>
          <button
            onClick={() => setStep(3)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg transition"
          >
            I have my proof file →
          </button>
        </div>
      )}

      {/* Step 3: Upload */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Step 3: Upload TLS Notary Proof</h2>
          <div className="bg-gray-900 border border-gray-800 border-dashed rounded-xl p-8 text-center">
            <input
              type="file"
              accept=".tlsn,.json"
              onChange={handleFileUpload}
              className="hidden"
              id="proof-upload"
            />
            <label
              htmlFor="proof-upload"
              className="cursor-pointer space-y-3 block"
            >
              <div className="text-4xl">📄</div>
              <div className="text-gray-400">
                Click to upload your .tlsn or .json proof file
              </div>
              <div className="text-xs text-gray-500">
                File is processed entirely in your browser — never sent to any server
              </div>
            </label>
          </div>
          {file && <p className="text-sm text-gray-400">File: {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>}
          {parseError && (
            <div className="bg-red-950 border border-red-800 rounded-lg p-4 text-sm text-red-300">
              {parseError}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Review & Redact */}
      {step === 4 && proof && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Step 4: Review & Describe</h2>

          {verificationResult && (
            <div className="bg-emerald-950 border border-emerald-800 rounded-lg p-4 text-sm text-emerald-300">
              ✅ {verificationResult}
            </div>
          )}

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-500">Server Domain</div>
                <div className="font-mono">{proof.serverDomain}</div>
              </div>
              <div>
                <div className="text-gray-500">Timestamp</div>
                <div className="font-mono">{new Date(proof.timestamp * 1000).toLocaleString()}</div>
              </div>
              <div className="col-span-2">
                <div className="text-gray-500">Proof Hash</div>
                <div className="font-mono text-xs break-all">{proof.proofHash}</div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-500 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(Number(e.target.value))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c, i) => (
                  <option key={c} value={i}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-500 mb-1">
                Redacted Description (public — do NOT include identifying info)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm h-24"
                placeholder="Describe the evidence without revealing your identity..."
              />
            </div>
          </div>

          <button
            onClick={() => setStep(5)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg transition"
          >
            Continue to Submit →
          </button>
        </div>
      )}

      {/* Step 5: Submit on-chain */}
      {step === 5 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Step 5: Submit to Blockchain</h2>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
            <p className="text-sm text-gray-400">
              Only the proof hash will be stored on-chain. Your wallet address will appear as the
              transaction sender — consider using a fresh wallet via Tor for maximum anonymity.
            </p>

            {isSuccess ? (
              <div className="bg-emerald-950 border border-emerald-800 rounded-lg p-4 text-emerald-300">
                ✅ Evidence submitted successfully!
                <div className="text-xs mt-2 font-mono">TX: {txHash}</div>
              </div>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isPending || isConfirming}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition"
              >
                {isPending ? "Confirm in wallet..." : isConfirming ? "Confirming..." : "Submit Evidence Hash"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export const TRUTH_REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_TRUTH_REGISTRY_ADDRESS as `0x${string}`;
export const VERIFIER_REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_VERIFIER_REGISTRY_ADDRESS as `0x${string}`;
export const WHISTLEBLOWER_VAULT_ADDRESS = process.env.NEXT_PUBLIC_WHISTLEBLOWER_VAULT_ADDRESS as `0x${string}`;

export const TRUTH_REGISTRY_ABI = [
  {
    name: "submitEvidence",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_proofHash", type: "bytes32" },
      { name: "_category", type: "uint8" },
      { name: "_redactedDescription", type: "string" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    name: "verifyEvidence",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "_id", type: "uint256" }],
    outputs: [],
  },
  {
    name: "publishEvidence",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "_id", type: "uint256" }],
    outputs: [],
  },
  {
    name: "challengeEvidence",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "_id", type: "uint256" }],
    outputs: [],
  },
  {
    name: "getEvidence",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "_id", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "proofHash", type: "bytes32" },
          { name: "category", type: "uint8" },
          { name: "redactedDescription", type: "string" },
          { name: "status", type: "uint8" },
          { name: "submittedAt", type: "uint256" },
          { name: "verifiedBy", type: "address" },
        ],
      },
    ],
  },
  {
    name: "nextId",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "EvidenceSubmitted",
    type: "event",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "proofHash", type: "bytes32", indexed: true },
      { name: "category", type: "uint8", indexed: false },
    ],
  },
] as const;

export const VERIFIER_REGISTRY_ABI = [
  {
    name: "isActiveVerifier",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "_verifier", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    name: "getVerifier",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "_verifier", type: "address" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "name", type: "string" },
          { name: "organization", type: "string" },
          { name: "active", type: "bool" },
          { name: "registeredAt", type: "uint256" },
          { name: "verificationsCount", type: "uint256" },
        ],
      },
    ],
  },
] as const;

export const WHISTLEBLOWER_VAULT_ABI = [
  {
    name: "depositReward",
    type: "function",
    stateMutability: "payable",
    inputs: [{ name: "_category", type: "uint8" }],
    outputs: [{ name: "poolId", type: "uint256" }],
  },
  {
    name: "claimReward",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_poolId", type: "uint256" },
      { name: "_leaf", type: "bytes32" },
      { name: "_proof", type: "bytes32[]" },
    ],
    outputs: [],
  },
  {
    name: "pools",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "amount", type: "uint256" },
      { name: "category", type: "uint8" },
      { name: "depositor", type: "address" },
      { name: "createdAt", type: "uint256" },
      { name: "active", type: "bool" },
    ],
  },
  {
    name: "nextPoolId",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export const CATEGORIES = ["Harassment", "Fraud", "Abuse", "Corruption", "Other"] as const;
export const STATUSES = ["Submitted", "Verified", "Published", "Challenged"] as const;

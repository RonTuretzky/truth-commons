/**
 * TLS Notary proof parser and verifier
 * Parses .tlsn attestation files client-side
 */

export interface TLSNProof {
  version: string;
  serverDomain: string;
  timestamp: number;
  requestUrl: string;
  redactedContent: string;
  rawProof: Uint8Array;
  proofHash: string;
}

export interface ParseResult {
  success: boolean;
  proof?: TLSNProof;
  error?: string;
}

/**
 * Parse a TLS Notary proof file (.tlsn / .json attestation)
 * Supports both binary .tlsn format and JSON attestation format
 */
export async function parseTLSNProof(file: File): Promise<ParseResult> {
  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Try JSON format first (TLS Notary browser extension output)
    try {
      const text = new TextDecoder().decode(bytes);
      const json = JSON.parse(text);
      return parseJSONAttestation(json, bytes);
    } catch {
      // Not JSON, try binary format
    }

    // Binary .tlsn format
    return parseBinaryProof(bytes);
  } catch (error) {
    return {
      success: false,
      error: `Failed to parse proof: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

async function parseJSONAttestation(json: Record<string, unknown>, rawBytes: Uint8Array): Promise<ParseResult> {
  // TLS Notary JSON attestation format
  const meta = json.meta as Record<string, unknown> | undefined;
  const session = json.session as Record<string, unknown> | undefined;

  const serverDomain =
    (meta?.server_name as string) ||
    (session?.server_name as string) ||
    extractDomainFromData(json);

  const timestamp =
    (meta?.timestamp as number) ||
    (session?.handshake_summary as Record<string, unknown>)?.time as number ||
    Math.floor(Date.now() / 1000);

  const requestUrl =
    (meta?.request_url as string) || `https://${serverDomain}`;

  // Extract content, with redaction
  const content = extractContent(json);

  const proofHash = await computeProofHash(rawBytes);

  return {
    success: true,
    proof: {
      version: (json.version as string) || "unknown",
      serverDomain,
      timestamp,
      requestUrl,
      redactedContent: content,
      rawProof: rawBytes,
      proofHash,
    },
  };
}

function parseBinaryProof(bytes: Uint8Array): ParseResult {
  // Basic binary format: look for TLS server hello to extract domain
  // This is a simplified parser for MVP
  const text = tryDecodeText(bytes);
  const domainMatch = text.match(/Host:\s*([^\r\n]+)/i) ||
    text.match(/([a-z0-9][-a-z0-9]*\.)+[a-z]{2,}/i);

  const serverDomain = domainMatch ? domainMatch[1] || domainMatch[0] : "unknown";

  return {
    success: true,
    proof: {
      version: "binary",
      serverDomain,
      timestamp: Math.floor(Date.now() / 1000),
      requestUrl: `https://${serverDomain}`,
      redactedContent: "[Binary proof — content available after verification]",
      rawProof: bytes,
      proofHash: computeProofHashSync(bytes),
    },
  };
}

function extractDomainFromData(json: Record<string, unknown>): string {
  const str = JSON.stringify(json);
  const match = str.match(/([a-z0-9][-a-z0-9]*\.[a-z]{2,})/i);
  return match ? match[1] : "unknown";
}

function extractContent(json: Record<string, unknown>): string {
  const transcript = json.transcript as Record<string, unknown> | undefined;
  if (transcript) {
    const sent = transcript.sent as string | undefined;
    const recv = transcript.received as string | undefined;
    const parts: string[] = [];
    if (sent) parts.push(`[Request]: ${sent.substring(0, 200)}...`);
    if (recv) parts.push(`[Response]: ${recv.substring(0, 500)}...`);
    return parts.join("\n") || "[No readable content]";
  }

  const substrings = json.substrings as Record<string, unknown> | undefined;
  if (substrings) {
    return JSON.stringify(substrings).substring(0, 500) + "...";
  }

  return "[Proof content requires full verification]";
}

function tryDecodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch {
    return "";
  }
}

/**
 * Compute SHA-256 hash of proof bytes (async, uses Web Crypto API)
 */
async function computeProofHash(bytes: Uint8Array): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes.buffer as ArrayBuffer);
  return "0x" + Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Synchronous hash computation fallback
 */
function computeProofHashSync(bytes: Uint8Array): string {
  // Simple hash for sync context — real app should use async version
  let hash = 0n;
  for (let i = 0; i < bytes.length; i++) {
    hash = ((hash << 8n) | BigInt(bytes[i])) % (2n ** 256n);
  }
  return "0x" + hash.toString(16).padStart(64, "0");
}

/**
 * Verify a TLS Notary proof
 * In production, this would verify the MPC signatures
 * For MVP, we verify structure and compute hash
 */
export async function verifyTLSNProof(proof: TLSNProof): Promise<{
  valid: boolean;
  details: string;
}> {
  // Verify basic structure
  if (!proof.serverDomain || proof.serverDomain === "unknown") {
    return { valid: false, details: "Could not extract server domain from proof" };
  }

  if (!proof.proofHash || proof.proofHash.length !== 66) {
    return { valid: false, details: "Invalid proof hash" };
  }

  // Verify timestamp is reasonable (not in future, not too old)
  const now = Math.floor(Date.now() / 1000);
  if (proof.timestamp > now + 3600) {
    return { valid: false, details: "Proof timestamp is in the future" };
  }

  // In production: verify MPC signatures, check notary public key, etc.
  return {
    valid: true,
    details: `Proof structure valid. Server: ${proof.serverDomain}, Time: ${new Date(proof.timestamp * 1000).toISOString()}`,
  };
}

/**
 * Compute the on-chain proof hash (what gets submitted to TruthRegistry)
 */
export async function getOnChainHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  return computeProofHash(new Uint8Array(buffer));
}

export default function GuidePage() {
  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <div>
        <h1 className="text-3xl font-bold">Whistleblower Guide</h1>
        <p className="text-gray-400 mt-2">
          Everything you need to know about safely capturing and submitting evidence.
        </p>
      </div>

      {/* TLS Notary Extension */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-emerald-400">1. Install TLS Notary Extension</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>
              Visit the{" "}
              <a
                href="https://github.com/tlsnotary/tlsn-extension/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                TLS Notary Extension releases page
              </a>
            </li>
            <li>Download the latest .zip file for your browser (Chrome/Firefox)</li>
            <li>
              <strong>Chrome:</strong> Go to <code className="bg-gray-800 px-1 rounded">chrome://extensions</code>,
              enable Developer Mode, and load the unpacked extension
            </li>
            <li>
              <strong>Firefox:</strong> Go to <code className="bg-gray-800 px-1 rounded">about:debugging</code>,
              click &ldquo;Load Temporary Add-on&rdquo; and select the manifest.json
            </li>
            <li>You should see the TLS Notary icon in your browser toolbar</li>
          </ol>
        </div>
      </section>

      {/* Capturing Proofs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-emerald-400">2. Capturing Proofs Safely</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <h3 className="font-semibold text-lg">Before You Start</h3>
          <div className="bg-red-950 border border-red-800 rounded-lg p-4 text-sm text-red-300 space-y-2">
            <p><strong>⚠️ CRITICAL SAFETY STEPS:</strong></p>
            <ul className="list-disc list-inside space-y-1">
              <li>Use <strong>Tor Browser</strong> or a trusted <strong>VPN</strong> (Mullvad, ProtonVPN)</li>
              <li>Use a <strong>private/incognito window</strong></li>
              <li>Close all other browser tabs and applications</li>
              <li>Do NOT capture proofs on a work computer or shared device</li>
              <li>Consider using a <strong>fresh OS installation</strong> (Tails OS recommended)</li>
              <li>Create a <strong>new, anonymous wallet</strong> for submitting to the blockchain</li>
            </ul>
          </div>

          <h3 className="font-semibold text-lg">Capture Steps</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Navigate to the page containing the evidence</li>
            <li>Click the TLS Notary extension icon</li>
            <li>Click &ldquo;Start Notarization&rdquo;</li>
            <li>The extension will intercept the TLS session and create a proof</li>
            <li>Wait for the notarization to complete (this may take 10-30 seconds)</li>
            <li>Click &ldquo;Export Proof&rdquo; to download the .tlsn file</li>
            <li>Save the file securely (encrypted USB drive recommended)</li>
          </ol>
        </div>
      </section>

      {/* Evidence Types */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-emerald-400">3. Supported Evidence Types</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-2">
            <h3 className="font-semibold">💬 Direct Messages</h3>
            <p className="text-sm text-gray-400">
              Twitter/X DMs, Instagram messages, Telegram, WhatsApp Web, Discord, etc.
              The proof verifies the message came from the platform&apos;s servers.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-2">
            <h3 className="font-semibold">📧 Emails</h3>
            <p className="text-sm text-gray-400">
              Gmail, Outlook, Yahoo, ProtonMail (web interface). Proves the email
              was served by the email provider.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-2">
            <h3 className="font-semibold">📱 Social Media Posts</h3>
            <p className="text-sm text-gray-400">
              Tweets, Facebook posts, Reddit comments, LinkedIn messages.
              Captures both public and private content with server verification.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-2">
            <h3 className="font-semibold">💰 Financial Records</h3>
            <p className="text-sm text-gray-400">
              Bank statements, transaction receipts, payment confirmations.
              Proves the financial data was served by the institution.
            </p>
          </div>
        </div>
      </section>

      {/* Legal Considerations */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-emerald-400">4. Legal Considerations</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <div className="bg-yellow-950 border border-yellow-800 rounded-lg p-4 text-sm text-yellow-300">
            <strong>⚠️ This is not legal advice.</strong> Consult with a qualified attorney
            in your jurisdiction before using cryptographic evidence in legal proceedings.
          </div>
          <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm">
            <li>TLS Notary proofs are cryptographically verifiable but may not be accepted in all courts</li>
            <li>The admissibility of digital evidence varies by jurisdiction</li>
            <li>Consider working with a journalist or legal organization for maximum impact</li>
            <li>Time-locked reveals can preserve evidence for future legal proceedings</li>
            <li>Recording communications may be subject to wiretapping laws — know your jurisdiction</li>
            <li>Whistleblower protection laws vary by country and industry</li>
          </ul>
        </div>
      </section>

      {/* Safety Tips */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-emerald-400">5. Safety Tips for Whistleblowers</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <div className="space-y-3 text-gray-300 text-sm">
            <div className="flex gap-3">
              <span className="text-xl">🧅</span>
              <div>
                <strong>Use Tor:</strong> Access this site and submit evidence through Tor Browser.
                This prevents your ISP and network administrators from seeing your activity.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-xl">🔑</span>
              <div>
                <strong>Fresh Wallet:</strong> Create a new Ethereum wallet for each submission.
                Fund it through a privacy-preserving method. Never reuse wallets.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-xl">💻</span>
              <div>
                <strong>Clean Device:</strong> Use Tails OS or a fresh Linux installation on a
                USB drive. Avoid using personal or work devices.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-xl">🤐</span>
              <div>
                <strong>OpSec:</strong> Don&apos;t tell anyone you&apos;re submitting evidence until it&apos;s
                safely on-chain. Don&apos;t discuss it on platforms that could be monitored.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-xl">📋</span>
              <div>
                <strong>Redact Carefully:</strong> Before submitting, review your description
                for any identifying information. Assume the adversary will read it.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-xl">⏰</span>
              <div>
                <strong>Time Locks:</strong> Use the time-locked reveal feature if you need
                evidence preserved but not immediately public.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How TLS Notary Works (Technical) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-emerald-400">6. How TLS Notary Works (Technical)</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4 text-sm text-gray-300">
          <p>
            TLS Notary uses <strong>multi-party computation (MPC)</strong> to create proofs about
            TLS sessions without compromising security:
          </p>
          <ol className="list-decimal list-inside space-y-2">
            <li>
              <strong>Session Setup:</strong> The Prover (you) establishes a normal TLS connection
              with the website. A Notary participates in the TLS handshake via MPC.
            </li>
            <li>
              <strong>Data Transfer:</strong> The website sends data normally. The Notary
              co-signs the encrypted data without seeing the plaintext.
            </li>
            <li>
              <strong>Selective Disclosure:</strong> You choose which parts of the transcript
              to reveal. Sensitive information (your username, cookies) can be redacted.
            </li>
            <li>
              <strong>Proof Generation:</strong> The extension generates a proof that includes
              the Notary&apos;s signature, the server&apos;s TLS certificate, and the revealed data.
            </li>
            <li>
              <strong>Verification:</strong> Anyone can verify the proof by checking the
              Notary&apos;s signature and the TLS certificate chain. No trust in the Prover required.
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}

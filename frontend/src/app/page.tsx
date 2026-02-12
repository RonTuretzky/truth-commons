import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="text-center py-16 space-y-6">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Truth Commons
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Cryptographic proof of web content for whistleblowers, journalists, and survivors.
          No identity required. No tracking. Just verifiable truth.
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Link
            href="/submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            Submit Evidence
          </Link>
          <Link
            href="/guide"
            className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            How It Works
          </Link>
        </div>
      </section>

      {/* How TLS Notary Works */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">How TLS Notary Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <div className="text-3xl">🔒</div>
            <h3 className="text-lg font-semibold">Capture</h3>
            <p className="text-gray-400 text-sm">
              Use the TLS Notary browser extension to create a cryptographic proof of any web content —
              DMs, emails, social posts, financial records — during your normal browsing session.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <div className="text-3xl">🔐</div>
            <h3 className="text-lg font-semibold">Prove</h3>
            <p className="text-gray-400 text-sm">
              The proof cryptographically verifies the data came from a specific server (e.g., Twitter, Gmail)
              without revealing your identity. You choose what to redact.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <div className="text-3xl">⛓️</div>
            <h3 className="text-lg font-semibold">Verify On-Chain</h3>
            <p className="text-gray-400 text-sm">
              Submit the proof hash to the blockchain. Trusted verifiers (journalists, organizations)
              can independently verify and publish the evidence. Tamper-proof forever.
            </p>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">Who This Is For</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="text-lg font-semibold text-emerald-400">🗣️ Survivors & Whistleblowers</h3>
            <p className="text-gray-400 text-sm">
              Prove you received threatening DMs, harassment, or evidence of abuse without revealing
              your account or identity. Your proof speaks for itself.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="text-lg font-semibold text-cyan-400">📰 Journalists</h3>
            <p className="text-gray-400 text-sm">
              Cryptographically verify source claims. No more &ldquo;trust me&rdquo; — verify that evidence
              actually came from the claimed server with mathematical certainty.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="text-lg font-semibold text-purple-400">⚖️ Legal Proceedings</h3>
            <p className="text-gray-400 text-sm">
              Create tamper-proof evidence with time-locked reveals. Evidence can be sealed until
              a legal proceeding requires it, with cryptographic guarantees of authenticity.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="text-lg font-semibold text-yellow-400">🔍 Investigators</h3>
            <p className="text-gray-400 text-sm">
              Browse verified evidence on-chain. Each piece of evidence carries cryptographic proof
              of its origin, verified by trusted organizations.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Notice */}
      <section className="bg-gray-900 border border-emerald-900 rounded-xl p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold text-emerald-400">🔒 Privacy First</h2>
        <div className="grid md:grid-cols-4 gap-4 text-sm text-gray-400">
          <div>
            <div className="text-2xl mb-2">🚫</div>
            <p>No tracking or analytics</p>
          </div>
          <div>
            <div className="text-2xl mb-2">🍪</div>
            <p>No cookies</p>
          </div>
          <div>
            <div className="text-2xl mb-2">💻</div>
            <p>All processing client-side</p>
          </div>
          <div>
            <div className="text-2xl mb-2">🧅</div>
            <p>Tor/VPN recommended</p>
          </div>
        </div>
      </section>
    </div>
  );
}

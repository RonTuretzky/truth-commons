"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export function Nav() {
  return (
    <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold text-emerald-400 hover:text-emerald-300">
            🛡️ Truth Commons
          </Link>
          <div className="hidden md:flex items-center gap-4 text-sm">
            <Link href="/submit" className="text-gray-400 hover:text-white transition">
              Submit Evidence
            </Link>
            <Link href="/evidence" className="text-gray-400 hover:text-white transition">
              Evidence
            </Link>
            <Link href="/verify" className="text-gray-400 hover:text-white transition">
              Verify
            </Link>
            <Link href="/rewards" className="text-gray-400 hover:text-white transition">
              Rewards
            </Link>
            <Link href="/guide" className="text-gray-400 hover:text-white transition">
              Guide
            </Link>
          </div>
        </div>
        <ConnectButton />
      </div>
    </nav>
  );
}

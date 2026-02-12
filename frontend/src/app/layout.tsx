import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Nav } from "@/components/nav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Truth Commons — ZK-TLS Whistleblowing",
  description:
    "Cryptographic proof of web content for whistleblowers. No tracking. No identity. Just truth.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-950 text-gray-100 min-h-screen`}>
        <Providers>
          <Nav />
          <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
          <footer className="border-t border-gray-800 mt-16 py-8 text-center text-sm text-gray-500">
            <p>Truth Commons — No tracking · No cookies · No analytics</p>
            <p className="mt-1">All evidence processing happens client-side. Only proof hashes are stored on-chain.</p>
            <p className="mt-1 text-yellow-600">⚠️ For your safety, use Tor Browser or a VPN when accessing this site.</p>
            <p className="mt-4 text-xs text-gray-600">
              LEGAL DISCLAIMER: This tool provides cryptographic evidence verification. It does not constitute legal advice.
              Consult a qualified attorney before using evidence in legal proceedings. The developers assume no liability
              for the use or misuse of this platform.
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}

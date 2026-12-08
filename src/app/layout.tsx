import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { SiteHeader } from "@/components/site-header";
import { network } from "@/lib/config";

export const metadata: Metadata = {
  title: {
    default: "SorobanScope — Soroban contract explorer",
    template: "%s · SorobanScope",
  },
  description:
    "Explore indexed Soroban events, decoded arguments and contract registrations on Stellar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-full bg-[var(--color-surface)] text-white">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-[var(--color-accent)] focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="mx-auto max-w-6xl px-4 py-8">
            {children}
          </main>
          <footer className="mx-auto max-w-6xl px-4 pb-10 pt-4 text-xs text-white/40">
            <p>
              SorobanScope Web · network: {network.label} ·{" "}
              <span className="font-mono">{network.rpcUrl}</span>
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}

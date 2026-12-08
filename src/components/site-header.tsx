import Link from "next/link";
import { NetworkBadge } from "@/components/network-badge";
import { WalletMenu } from "@/components/wallet-menu";

const NAV = [
  { href: "/", label: "Contracts" },
  { href: "/webhooks", label: "Webhooks" },
  { href: "/docs", label: "Docs" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <span aria-hidden className="text-lg">
            🔭
          </span>
          <span>SorobanScope</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-white/70 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <NetworkBadge />
          <WalletMenu />
        </div>
      </div>
    </header>
  );
}

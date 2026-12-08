import { network } from "@/lib/config";

/**
 * A deliberately prominent network indicator. The app defaults to testnet and
 * this badge must always be visible so a session is never ambiguous.
 */
export function NetworkBadge() {
  const isTestnet = network.id === "testnet";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
        isTestnet
          ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
          : "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
      }`}
      title={`Connected network: ${network.label}`}
      data-testid="network-badge"
    >
      <span
        aria-hidden
        className={`h-2 w-2 rounded-full ${isTestnet ? "bg-amber-300" : "bg-emerald-300"}`}
      />
      {network.label}
    </span>
  );
}

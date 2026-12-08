import Link from "next/link";
import type { Contract } from "@/lib/api";
import { truncateMiddle, formatNumber } from "@/lib/format";
import { explorerContractUrl } from "@/lib/config";

export function ContractList({ contracts }: { contracts: Contract[] }) {
  return (
    <ul className="divide-y divide-[var(--color-border-subtle)]" data-testid="contract-list">
      {contracts.map((contract) => (
        <li key={contract.id} className="py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div className="min-w-0">
              <Link
                href={`/contracts/${contract.contractId}`}
                className="font-medium text-white hover:text-[var(--color-accent-strong)]"
              >
                {contract.name || "Unnamed contract"}
              </Link>
              <p className="mt-0.5 font-mono text-xs text-white/50" title={contract.contractId}>
                {truncateMiddle(contract.contractId, 10, 10)}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-white/50">
              <span title="Registry entry id">#{formatNumber(contract.entryId)}</span>
              <span
                className={`rounded-full px-2 py-0.5 ${
                  contract.active
                    ? "bg-emerald-400/15 text-emerald-200"
                    : "bg-white/10 text-white/60"
                }`}
              >
                {contract.active ? "active" : "inactive"}
              </span>
              <span title="Ledger of last update">ledger {formatNumber(contract.updatedAtLedger)}</span>
              <a
                href={explorerContractUrl(contract.contractId)}
                target="_blank"
                rel="noreferrer"
                className="text-white/50 underline hover:text-white/80"
              >
                explorer
              </a>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

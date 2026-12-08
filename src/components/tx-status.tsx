import { explorerTxUrl } from "@/lib/config";
import { truncateMiddle } from "@/lib/format";

export type TxStatus = "pending" | "success" | "failure";

const STYLES: Record<TxStatus, string> = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  success: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
  failure: "border-red-400/40 bg-red-400/10 text-red-200",
};

const LABELS: Record<TxStatus, string> = {
  pending: "Pending",
  success: "Success",
  failure: "Failed",
};

/**
 * Consistent transaction status pill. Success links to stellar.expert; failure
 * shows a readable error when one is available.
 */
export function TransactionStatus({
  status,
  txHash,
  error,
}: {
  status: TxStatus;
  txHash?: string | null;
  error?: string | null;
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${STYLES[status]}`}
        data-testid="tx-status"
        data-status={status}
      >
        {status === "pending" ? (
          <span
            aria-hidden
            className="h-2 w-2 animate-pulse rounded-full bg-amber-300"
          />
        ) : null}
        {LABELS[status]}
      </span>
      {txHash ? (
        <a
          href={explorerTxUrl(txHash)}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs text-white/60 underline hover:text-white"
          title={txHash}
        >
          {truncateMiddle(txHash, 8, 8)}
        </a>
      ) : null}
      {status === "failure" && error ? (
        <span className="break-words text-xs text-red-200">{error}</span>
      ) : null}
    </span>
  );
}

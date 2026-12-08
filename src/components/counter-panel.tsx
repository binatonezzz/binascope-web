"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useWallet } from "@/lib/wallet";
import { incrementCounter, readCounterValue } from "@/lib/soroban";
import { explorerTxUrl } from "@/lib/config";
import { ErrorState, LoadingState } from "@/components/states";
import { truncateMiddle } from "@/lib/format";

/**
 * Write panel for the demo `counter` contract — reads the current value and
 * calls `increment()` through the generated binding.
 */
export function CounterPanel() {
  const { address, signTransaction, signAuthEntry } = useWallet();
  const queryClient = useQueryClient();

  const valueQuery = useQuery({
    queryKey: ["counter-value"],
    queryFn: () => readCounterValue(),
    retry: 1,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (!address) throw new Error("Connect a wallet to send a transaction.");
      return incrementCounter({
        publicKey: address,
        signTransaction: (xdr) => signTransaction(xdr),
        signAuthEntry: (entry) => signAuthEntry(entry),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["counter-value"] });
    },
  });

  return (
    <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-raised)] p-5">
      <h2 className="text-base font-semibold text-white">Counter</h2>
      <p className="mt-1 text-sm text-white/60">
        Live value read from the contract, plus a signed <code>increment()</code> call.
      </p>

      <div className="mt-4">
        {valueQuery.isLoading ? (
          <LoadingState label="Reading counter value…" />
        ) : valueQuery.isError ? (
          <ErrorState
            message={
              valueQuery.error instanceof Error ? valueQuery.error.message : "Read failed."
            }
            onRetry={() => void valueQuery.refetch()}
          />
        ) : (
          <p className="text-sm text-white/80">
            Current value:{" "}
            <span className="font-mono text-lg text-white" data-testid="counter-value">
              {valueQuery.data?.toString() ?? "—"}
            </span>
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || !address}
          className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
        >
          {mutation.isPending ? "Signing…" : "Increment"}
        </button>
        {!address ? (
          <span className="text-xs text-white/50">Connect a wallet to write</span>
        ) : null}
      </div>

      {mutation.isError ? (
        <p role="alert" className="mt-3 break-words text-sm text-red-300">
          {mutation.error instanceof Error ? mutation.error.message : "Transaction failed."}
        </p>
      ) : null}

      {mutation.isSuccess ? (
        <p role="status" className="mt-3 break-words text-sm text-emerald-300">
          {mutation.data.summary}.{" "}
          {mutation.data.hash ? (
            <a
              className="underline"
              href={explorerTxUrl(mutation.data.hash)}
              target="_blank"
              rel="noreferrer"
            >
              tx {truncateMiddle(mutation.data.hash, 8, 8)}
            </a>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

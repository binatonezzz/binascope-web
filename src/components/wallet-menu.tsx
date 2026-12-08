"use client";

import { useEffect, useRef, useState } from "react";
import { useWallet } from "@/lib/wallet";
import { truncateMiddle } from "@/lib/format";

export function WalletMenu() {
  const { address, connect, disconnect, isConnecting, error, wallets, availability, clearError } =
    useWallet();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const availabilityById = new Map(availability.map((w) => [w.id, w.isAvailable]));

  async function handleConnect(walletId: string) {
    try {
      await connect(walletId);
      setOpen(false);
    } catch {
      /* error surfaced via context */
    }
  }

  if (address) {
    return (
      <div className="flex items-center gap-2">
        <span
          className="rounded-md border border-[var(--color-border-subtle)] bg-black/20 px-3 py-1.5 font-mono text-xs text-white/80"
          title={address}
          data-testid="wallet-address"
        >
          {truncateMiddle(address, 5, 5)}
        </span>
        <button
          type="button"
          onClick={() => void disconnect()}
          className="rounded-md border border-[var(--color-border-subtle)] px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/5"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          clearError();
          setOpen(true);
        }}
        className="rounded-md bg-[var(--color-accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-accent-strong)]"
        data-testid="connect-wallet"
      >
        Connect wallet
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Select a wallet"
            className="w-full max-w-md rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-raised)] p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Connect a wallet</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded px-2 py-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>
            <ul className="space-y-2">
              {wallets.map((wallet) => {
                const isAvailable = availabilityById.get(wallet.id);
                return (
                  <li key={wallet.id}>
                    <button
                      type="button"
                      disabled={isConnecting}
                      onClick={() => void handleConnect(wallet.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-[var(--color-border-subtle)] px-4 py-3 text-left text-sm text-white hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="font-medium">{wallet.name}</span>
                      {isAvailable === false ? (
                        <span className="text-xs text-amber-200">Not installed</span>
                      ) : (
                        <span className="text-xs text-white/50">Connect →</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            {error ? (
              <p role="alert" className="mt-4 text-sm text-red-300">
                {error}
              </p>
            ) : null}
            <p className="mt-4 text-xs text-white/40">
              Wallets run on-chain testnet. Never share your secret key.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

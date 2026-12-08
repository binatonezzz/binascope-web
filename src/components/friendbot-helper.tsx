"use client";

import { useState } from "react";
import { network, explorerAccountUrl } from "@/lib/config";
import { useWallet } from "@/lib/wallet";

type Status = "idle" | "funding" | "funded" | "error";

/** Fund a testnet account via friendbot. Hidden on networks without friendbot. */
export function FriendbotHelper() {
  const { address } = useWallet();
  const [account, setAccount] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  if (!network.friendbotUrl) return null;

  const target = account.trim() || address || "";

  async function fund() {
    if (!target) {
      setStatus("error");
      setMessage("Enter an account address or connect a wallet first.");
      return;
    }
    setStatus("funding");
    setMessage(null);
    try {
      const response = await fetch(
        `${network.friendbotUrl}?addr=${encodeURIComponent(target)}`,
        { method: "POST" },
      );
      if (!response.ok) {
        throw new Error(`Friendbot responded with ${response.status}.`);
      }
      setStatus("funded");
      setMessage(`Funded ${target}. It may take a few seconds to appear on-chain.`);
    } catch (cause) {
      setStatus("error");
      setMessage(cause instanceof Error ? cause.message : "Friendbot request failed.");
    }
  }

  return (
    <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-raised)] p-5">
      <h2 className="text-base font-semibold text-white">Fund with friendbot</h2>
      <p className="mt-1 text-sm text-white/60">
        Get free testnet XLM to pay transaction fees. Only available on {network.label}.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="friendbot-account">
          Account to fund
        </label>
        <input
          id="friendbot-account"
          value={account}
          onChange={(event) => setAccount(event.target.value)}
          placeholder={address ?? "G… account address"}
          className="flex-1 rounded-md border border-[var(--color-border-subtle)] bg-black/30 px-3 py-2 font-mono text-xs text-white placeholder:text-white/30"
          spellCheck={false}
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => void fund()}
          disabled={status === "funding"}
          className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
        >
          {status === "funding" ? "Funding…" : "Fund with friendbot"}
        </button>
      </div>
      {message ? (
        <p
          role={status === "error" ? "alert" : "status"}
          className={`mt-3 break-words text-sm ${status === "error" ? "text-red-300" : "text-emerald-300"}`}
        >
          {message}
          {status === "funded" && target ? (
            <>
              {" "}
              <a
                className="underline"
                href={explorerAccountUrl(target)}
                target="_blank"
                rel="noreferrer"
              >
                View on stellar.expert
              </a>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

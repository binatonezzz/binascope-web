"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWallet } from "@/lib/wallet";
import { registerContract, type RegisterInput } from "@/lib/soroban";
import { explorerTxUrl } from "@/lib/config";
import { truncateMiddle } from "@/lib/format";

const EMPTY: RegisterInput = { contractId: "", name: "", sourceUrl: "", wasmHash: "" };

function validate(input: RegisterInput): string | null {
  if (!/^C[A-Z2-7]{55}$/.test(input.contractId)) return "Enter a valid contract id (C…).";
  if (!input.name.trim()) return "Give the contract a display name.";
  if (input.wasmHash && !/^[0-9a-fA-F]{64}$/.test(input.wasmHash))
    return "Wasm hash must be 64 hex characters.";
  return null;
}

/** Register a contract in the on-chain registry (uses the generated `registry` binding). */
export function RegisterContract() {
  const { address, signTransaction, signAuthEntry } = useWallet();
  const queryClient = useQueryClient();
  const [input, setInput] = useState<RegisterInput>(EMPTY);
  const [validationError, setValidationError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (payload: RegisterInput) => {
      if (!address) throw new Error("Connect a wallet first.");
      return registerContract(
        {
          publicKey: address,
          signTransaction: (xdr) => signTransaction(xdr),
          signAuthEntry: (entry) => signAuthEntry(entry),
        },
        payload,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contracts"] });
      setInput(EMPTY);
    },
  });

  function update<K extends keyof RegisterInput>(key: K, value: RegisterInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  function submit() {
    const error = validate(input);
    setValidationError(error);
    if (error) return;
    mutation.mutate(input);
  }

  return (
    <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-raised)] p-5">
      <h2 className="text-base font-semibold text-white">Register a contract</h2>
      <p className="mt-1 text-sm text-white/60">
        Add a contract to the on-chain registry so the indexer starts tracking its events.
        {address ? null : " Connect a wallet to sign the registration."}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Contract id" htmlFor="register-contract-id">
          <input
            id="register-contract-id"
            value={input.contractId}
            onChange={(event) => update("contractId", event.target.value)}
            placeholder="C…"
            className="input font-mono text-xs"
            spellCheck={false}
            autoComplete="off"
          />
        </Field>
        <Field label="Name" htmlFor="register-name">
          <input
            id="register-name"
            value={input.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="My contract"
            className="input"
            autoComplete="off"
          />
        </Field>
        <Field label="Source URL" htmlFor="register-source-url">
          <input
            id="register-source-url"
            value={input.sourceUrl}
            onChange={(event) => update("sourceUrl", event.target.value)}
            placeholder="https://github.com/…"
            className="input"
            autoComplete="off"
          />
        </Field>
        <Field label="Wasm hash (hex)" htmlFor="register-wasm-hash">
          <input
            id="register-wasm-hash"
            value={input.wasmHash}
            onChange={(event) => update("wasmHash", event.target.value)}
            placeholder="64 hex chars"
            className="input font-mono text-xs"
            spellCheck={false}
            autoComplete="off"
          />
        </Field>
      </div>

      {validationError ? (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {validationError}
        </p>
      ) : null}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={mutation.isPending}
          className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
        >
          {mutation.isPending ? "Registering…" : "Register"}
        </button>
        {!address ? <span className="text-xs text-white/50">Wallet not connected</span> : null}
      </div>

      {mutation.isError ? (
        <p role="alert" className="mt-3 break-words text-sm text-red-300">
          {mutation.error instanceof Error ? mutation.error.message : "Registration failed."}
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

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-medium text-white/60">
        {label}
      </label>
      {children}
    </div>
  );
}

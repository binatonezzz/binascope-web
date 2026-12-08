"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getContracts, getHealth } from "@/lib/api";
import { DEFAULT_PAGE_SIZE, network } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { Card, EmptyState, ErrorState, LoadingState } from "@/components/states";
import { SearchBar } from "@/components/search-bar";
import { ContractList } from "@/components/contract-list";
import { RegisterContract } from "@/components/register-contract";
import { FriendbotHelper } from "@/components/friendbot-helper";

const CONTRACT_ID = /^C[A-Z2-7]{55}$/;

export default function HomePage() {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);

  const contractsQuery = useQuery({
    queryKey: ["contracts", { limit: DEFAULT_PAGE_SIZE * 2 }],
    queryFn: ({ signal }) => getContracts({ limit: DEFAULT_PAGE_SIZE * 2 }, signal),
  });

  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: 15_000,
  });

  function handleSearch(raw: string) {
    setNotice(null);
    const query = raw.trim();
    if (!query) return;

    if (CONTRACT_ID.test(query)) {
      router.push(`/contracts/${query}`);
      return;
    }

    const list = contractsQuery.data?.data ?? [];
    const numeric = /^\d+$/.test(query);
    const matches = list.filter((contract) =>
      numeric
        ? contract.entryId === Number(query)
        : contract.contractId === query ||
          contract.name.toLowerCase().includes(query.toLowerCase()),
    );

    if (matches.length === 1) {
      router.push(`/contracts/${matches[0].contractId}`);
      return;
    }
    setNotice(
      matches.length > 1
        ? `Multiple contracts match “${query}”. Refine your search.`
        : `No registered contract matches “${query}”. You can still open a contract by its id.`,
    );
  }

  const contracts = contractsQuery.data?.data ?? [];

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Explore Soroban contracts</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/60">
            Search indexed contracts on {network.label}, inspect their decoded events, and stream
            new activity live. Everything here is read from the SorobanScope indexer.
          </p>
        </div>
        <SearchBar onSubmit={handleSearch} />
        {notice ? (
          <p role="status" className="text-sm text-amber-200">
            {notice}
          </p>
        ) : null}
        <p className="text-xs text-white/40">
          Indexer:{" "}
          {healthQuery.isLoading ? (
            <span>checking…</span>
          ) : healthQuery.isError ? (
            <span className="text-amber-300">unreachable ({network.id} API)</span>
          ) : (
            <span className="text-emerald-300">
              {String(healthQuery.data?.status ?? "ok")} · latest ledger{" "}
              {formatNumber(healthQuery.data?.latest_ledger ?? 0)}
            </span>
          )}
        </p>
      </section>

      <Card title="Registered contracts">
        {contractsQuery.isLoading ? (
          <LoadingState label="Loading contracts…" />
        ) : contractsQuery.isError ? (
          <ErrorState
            message={
              contractsQuery.error instanceof Error
                ? contractsQuery.error.message
                : "Failed to load contracts."
            }
            onRetry={() => void contractsQuery.refetch()}
          />
        ) : contracts.length === 0 ? (
          <EmptyState
            title="No contracts registered yet"
            description="Register one below, or run the indexer to populate the registry."
          />
        ) : (
          <ContractList contracts={contracts} />
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <RegisterContract />
        <FriendbotHelper />
      </div>
    </div>
  );
}

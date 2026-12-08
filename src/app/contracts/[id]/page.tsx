"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getContract, getEvents, type Event } from "@/lib/api";
import { EVENT_POLL_INTERVAL_MS, DEFAULT_PAGE_SIZE, explorerContractUrl, network } from "@/lib/config";
import { formatNumber, formatRelative, truncateMiddle } from "@/lib/format";
import { Card, EmptyState, ErrorState, LoadingState } from "@/components/states";
import { EventList } from "@/components/event-list";
import { CounterPanel } from "@/components/counter-panel";

export default function ContractPage() {
  const params = useParams<{ id: string }>();
  const contractId = typeof params?.id === "string" ? params.id : "";

  const contractQuery = useQuery({
    queryKey: ["contract", contractId],
    queryFn: ({ signal }) => getContract(contractId, signal),
    enabled: Boolean(contractId),
  });

  const eventsQuery = useQuery({
    queryKey: ["events", { contractId }],
    queryFn: ({ signal }) => getEvents({ contractId, limit: DEFAULT_PAGE_SIZE }, signal),
    enabled: Boolean(contractId),
    refetchInterval: EVENT_POLL_INTERVAL_MS,
  });

  const contract = contractQuery.data;
  const events: Event[] = [...(eventsQuery.data?.data ?? [])].sort((a, b) => b.ledger - a.ledger);

  return (
    <div className="space-y-8">
      <nav className="text-xs text-white/50">
        <Link href="/" className="hover:text-white">
          Contracts
        </Link>{" "}
        / <span className="font-mono">{truncateMiddle(contractId, 8, 8)}</span>
      </nav>

      <Card
        title="Contract"
        action={
          <a
            href={explorerContractUrl(contractId)}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-white/60 underline hover:text-white"
          >
            View on stellar.expert
          </a>
        }
      >
        {contractQuery.isLoading ? (
          <LoadingState label="Loading contract…" />
        ) : contractQuery.isError ? (
          <ErrorState
            message={
              contractQuery.error instanceof Error
                ? contractQuery.error.message
                : "Failed to load the contract."
            }
            onRetry={() => void contractQuery.refetch()}
          />
        ) : contract ? (
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            <Metadata label="Name">{contract.name || "—"}</Metadata>
            <Metadata label="Registry entry">#{formatNumber(contract.entryId)}</Metadata>
            <Metadata label="Contract id">
              <span className="break-all font-mono text-xs">{contract.contractId}</span>
            </Metadata>
            <Metadata label="Status">
              <span className={contract.active ? "text-emerald-300" : "text-white/60"}>
                {contract.active ? "active" : "inactive"}
              </span>
            </Metadata>
            <Metadata label="Owner">
              <span className="font-mono text-xs">{truncateMiddle(contract.owner, 10, 10)}</span>
            </Metadata>
            <Metadata label="Wasm hash">
              <span className="break-all font-mono text-xs">{contract.wasmHash || "—"}</span>
            </Metadata>
            <Metadata label="Source">
              {contract.sourceUrl ? (
                <a
                  href={contract.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all underline"
                >
                  {contract.sourceUrl}
                </a>
              ) : (
                "—"
              )}
            </Metadata>
            <Metadata label="Registered / updated ledger">
              {formatNumber(contract.registeredAtLedger)} / {formatNumber(contract.updatedAtLedger)}
            </Metadata>
            <Metadata label="Events indexed">
              {contract.stats ? formatNumber(contract.stats.eventCount) : "—"}
            </Metadata>
          </dl>
        ) : (
          <EmptyState title="Contract not found" />
        )}
      </Card>

      {contractId === network.contracts.counter ? <CounterPanel /> : null}

      <Card
        title="Live events"
        action={
          <span className="inline-flex items-center gap-2 text-xs text-white/50">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" aria-hidden />
            polling every {Math.round(EVENT_POLL_INTERVAL_MS / 1000)}s
          </span>
        }
      >
        {eventsQuery.isLoading ? (
          <LoadingState label="Loading events…" />
        ) : eventsQuery.isError ? (
          <ErrorState
            message={
              eventsQuery.error instanceof Error
                ? eventsQuery.error.message
                : "Failed to load events."
            }
            onRetry={() => void eventsQuery.refetch()}
          />
        ) : events.length === 0 ? (
          <EmptyState
            title="No events yet"
            description="Once the indexer observes an event for this contract it will appear here automatically."
          />
        ) : (
          <>
            <p className="mb-3 text-xs text-white/40">
              {events.length} event{events.length === 1 ? "" : "s"} · newest first
              {eventsQuery.dataUpdatedAt
                ? ` · updated ${formatRelative(new Date(eventsQuery.dataUpdatedAt).toISOString())}`
                : ""}
            </p>
            <EventList events={events} />
          </>
        )}
      </Card>
    </div>
  );
}

function Metadata({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-white/40">{label}</dt>
      <dd className="text-white/85">{children}</dd>
    </div>
  );
}

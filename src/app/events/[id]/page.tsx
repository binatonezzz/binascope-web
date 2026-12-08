"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getEvent } from "@/lib/api";
import { explorerLedgerUrl, explorerTxUrl } from "@/lib/config";
import { formatNumber, formatTimestamp, prettyJson, truncateMiddle } from "@/lib/format";
import { Card, EmptyState, ErrorState, LoadingState } from "@/components/states";
import { RawXdr } from "@/components/raw-xdr";
import { TransactionStatus } from "@/components/tx-status";

export default function EventPage() {
  const params = useParams<{ id: string }>();
  const eventId = typeof params?.id === "string" ? params.id : "";

  const eventQuery = useQuery({
    queryKey: ["event", eventId],
    queryFn: ({ signal }) => getEvent(eventId, signal),
    enabled: Boolean(eventId),
  });

  const event = eventQuery.data;

  return (
    <div className="space-y-8">
      <nav className="text-xs text-white/50">
        <Link href="/" className="hover:text-white">
          Contracts
        </Link>
        {event ? (
          <>
            {" / "}
            <Link href={`/contracts/${event.contractId}`} className="hover:text-white">
              {truncateMiddle(event.contractId, 8, 8)}
            </Link>
          </>
        ) : null}
        {" / "}
        <span className="font-mono">{truncateMiddle(eventId, 8, 8)}</span>
      </nav>

      {eventQuery.isLoading ? (
        <LoadingState label="Loading event…" />
      ) : eventQuery.isError ? (
        <ErrorState
          message={eventQuery.error instanceof Error ? eventQuery.error.message : "Failed to load event."}
          onRetry={() => void eventQuery.refetch()}
        />
      ) : !event ? (
        <EmptyState title="Event not found" />
      ) : (
        <>
          <Card title={event.eventName || event.type || "Event"}>
            <div className="space-y-4">
              <TransactionStatus
                status={event.inSuccessfulContractCall ? "success" : "failure"}
                txHash={event.txHash}
                error={event.inSuccessfulContractCall ? null : "Contract call reverted."}
              />
              <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                <Field label="Type">{event.type || "—"}</Field>
                <Field label="Event name">{event.eventName || "—"}</Field>
                <Field label="Ledger">
                  <a
                    href={explorerLedgerUrl(event.ledger)}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {formatNumber(event.ledger)}
                  </a>
                </Field>
                <Field label="Closed at">{formatTimestamp(event.ledgerClosedAt)}</Field>
                <Field label="Contract">
                  <Link href={`/contracts/${event.contractId}`} className="break-all font-mono text-xs underline">
                    {event.contractId}
                  </Link>
                </Field>
                <Field label="Transaction">
                  <a
                    href={explorerTxUrl(event.txHash)}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all font-mono text-xs underline"
                  >
                    {event.txHash}
                  </a>
                </Field>
                <Field label="Decoded">{event.decoded ? "yes" : "no"}</Field>
                <Field label="Successful call">
                  {event.inSuccessfulContractCall ? "yes" : "no"}
                </Field>
              </dl>
            </div>
          </Card>

          <Card title="Decoded arguments">
            <div className="space-y-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">
                  Topics
                </p>
                <pre className="overflow-x-auto rounded-lg border border-[var(--color-border-subtle)] bg-black/30 p-3 text-xs text-emerald-200">
                  {prettyJson(event.topics)}
                </pre>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">
                  Data
                </p>
                <pre className="overflow-x-auto rounded-lg border border-[var(--color-border-subtle)] bg-black/30 p-3 text-xs text-sky-200">
                  {prettyJson(event.data)}
                </pre>
              </div>
            </div>
          </Card>

          <Card title="On-chain payload">
            <RawXdr rawTopics={event.rawTopics} rawValue={event.rawValue} />
          </Card>
        </>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-white/40">{label}</dt>
      <dd className="break-words text-white/85">{children}</dd>
    </div>
  );
}

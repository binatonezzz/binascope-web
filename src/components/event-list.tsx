import Link from "next/link";
import type { Event } from "@/lib/api";
import { formatNumber, formatRelative, truncateMiddle } from "@/lib/format";

export function EventList({ events }: { events: Event[] }) {
  return (
    <ul className="divide-y divide-[var(--color-border-subtle)]" data-testid="event-list">
      {events.map((event) => (
        <li key={event.id} className="py-3" data-testid="event-row">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div className="min-w-0">
              <Link
                href={`/events/${event.id}`}
                className="font-medium text-white hover:text-[var(--color-accent-strong)]"
              >
                {event.eventName || event.type || "event"}
              </Link>
              <p className="mt-0.5 font-mono text-xs text-white/50" title={event.txHash}>
                tx {truncateMiddle(event.txHash, 8, 8)}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-white/50">
              <span title="Ledger">ledger {formatNumber(event.ledger)}</span>
              <span title={event.ledgerClosedAt}>{formatRelative(event.ledgerClosedAt)}</span>
              {event.decoded ? (
                <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-200">
                  decoded
                </span>
              ) : (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/60">raw</span>
              )}
              {event.inSuccessfulContractCall ? null : (
                <span className="rounded-full bg-red-400/15 px-2 py-0.5 text-red-200">failed</span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

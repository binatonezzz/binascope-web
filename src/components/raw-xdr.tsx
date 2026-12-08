"use client";

import { useState } from "react";

/**
 * Collapsible viewer for the raw base64 XDR behind a decoded event. The toggle
 * keeps the decoded view readable while still exposing the on-chain truth.
 */
export function RawXdr({ rawTopics, rawValue }: { rawTopics: string[]; rawValue: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-[var(--color-border-subtle)] bg-black/20">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-white/80 hover:bg-white/5"
        data-testid="raw-xdr-toggle"
      >
        <span>Raw XDR</span>
        <span aria-hidden className="text-white/50">
          {open ? "Hide" : "Show"}
        </span>
      </button>
      {open ? (
        <div className="space-y-3 border-t border-[var(--color-border-subtle)] px-4 py-3" data-testid="raw-xdr-content">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">
              Topics ({rawTopics.length}, base64)
            </p>
            {rawTopics.length ? (
              <ol className="space-y-1">
                {rawTopics.map((topic, index) => (
                  <li key={index} className="break-all font-mono text-xs text-emerald-200">
                    <span className="text-white/40">[{index}]</span> {topic}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-white/40">No topics.</p>
            )}
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">
              Value (base64)
            </p>
            <p className="break-all font-mono text-xs text-sky-200">{rawValue || "—"}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

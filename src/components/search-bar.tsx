"use client";

import { useState, type FormEvent } from "react";

export function SearchBar({
  onSubmit,
  placeholder = "Search by contract ID (C…) or registry entry",
  cta = "Search",
}: {
  onSubmit: (value: string) => void;
  placeholder?: string;
  cta?: string;
}) {
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(value.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor="contract-search">
        Search contracts
      </label>
      <input
        id="contract-search"
        name="query"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="flex-1 rounded-md border border-[var(--color-border-subtle)] bg-black/30 px-4 py-3 font-mono text-sm text-white placeholder:text-white/30"
        spellCheck={false}
        autoComplete="off"
        data-testid="contract-search-input"
      />
      <button
        type="submit"
        className="rounded-md bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--color-accent-strong)]"
        data-testid="contract-search-submit"
      >
        {cta}
      </button>
    </form>
  );
}

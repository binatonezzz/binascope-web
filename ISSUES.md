# SorobanScope Web — Issue Backlog

> **Draft only.** These are scoped issues for maintainers to review and post manually.
> Do **not** treat this file as the tracker; it is a planning document.
> Complexity is a rough size estimate: **Trivial** (hours), **Medium** (a day or two),
> **High** (several days).

---

### 1. Support an explicit mainnet network switch with guardrails

**Context.** The app defaults to testnet and clearly labels it, but `MAINNET` in
`src/lib/config.ts` only holds placeholder contract IDs and there is no UI to switch.
Shipping mainnet safely needs a switch plus repeated signalling so nobody sends a
transaction to the wrong network.

**Acceptance criteria**
- [ ] `resolveNetworkId()` reads `NEXT_PUBLIC_NETWORK` and the header exposes a network selector.
- [ ] Switching requires a confirmation dialog and the choice persists in `localStorage`.
- [ ] Write actions (register, increment) are disabled with an explanatory message while mainnet IDs are placeholders.
- [ ] `README` documents how to run against mainnet.

**Files:** `src/lib/config.ts`, `src/components/network-badge.tsx`, `src/components/site-header.tsx`, `README.md`
**Complexity:** Medium

---

### 2. Search a contract by registry entry id (not only contract ID)

**Context.** The home search box only recognises a `C…` contract address. The registry
assigns a numeric `id`, and users frequently have that id (e.g. from a link) rather than
the full address.

**Acceptance criteria**
- [ ] Entering a positive integer navigates to the contract fetched via `getContract`/registry `get({ id })`.
- [ ] Invalid input shows an inline, accessible error rather than navigating.
- [ ] A test covers both the address path and the numeric path.

**Files:** `src/app/page.tsx`, `src/components/search-bar.tsx`, `src/lib/api.ts`
**Complexity:** Medium

---

### 3. Copy-to-clipboard buttons for hashes and addresses

**Context.** Contract IDs, transaction hashes and `wasmHash` values are long and are
currently selected by hand. A one-click copy button is expected in any explorer.

**Acceptance criteria**
- [ ] A reusable `<CopyButton value=… />` renders next to every hash/address.
- [ ] Success is announced to screen readers (`aria-live`) and via a visible toast/checkmark.
- [ ] Falls back gracefully when the Clipboard API is unavailable.

**Files:** `src/components/contract-list.tsx`, `src/app/contracts/[id]/page.tsx`, `src/app/events/[id]/page.tsx`
**Complexity:** Trivial

---

### 4. Pause / resume the live event stream with a connection indicator

**Context.** The contract page polls events every few seconds. Users need to freeze the
list to read it, and to know whether the stream is live or stalled.

**Acceptance criteria**
- [ ] A pause/resume control toggles `refetchInterval` without losing loaded events.
- [ ] An indicator shows live / paused / error (last successful fetch time).
- [ ] Pausing is keyboard operable and state is reflected via `aria-pressed`.

**Files:** `src/app/contracts/[id]/page.tsx`, `src/components/event-list.tsx`
**Complexity:** Medium

---

### 5. Syntax-highlight decoded JSON payloads

**Context.** Decoded event args are shown as plain pretty-printed JSON. Highlighting
keys, strings, numbers and addresses makes large payloads far easier to read.

**Acceptance criteria**
- [ ] Decoded JSON is rendered with token colours (no `innerHTML` injection of untrusted data).
- [ ] The raw toggle still shows the exact base64 with no transformation.
- [ ] Works with the existing dark theme.

**Files:** `src/app/events/[id]/page.tsx`, `src/components/raw-xdr.tsx`, `src/app/globals.css`
**Complexity:** Medium

---

### 6. Edit and enable/disable existing webhooks

**Context.** `/webhooks` can create and delete, but not change a URL, event name filter
or active flag. The API already supports `POST /webhooks` for updates (documented).

**Acceptance criteria**
- [ ] Each webhook row offers edit (URL, event name) and an active toggle.
- [ ] Mutations invalidate the `["webhooks"]` query and surface errors.
- [ ] Only the owner's webhooks can be edited (enforced by the API/JWT).

**Files:** `src/components/webhooks-manager.tsx`, `src/lib/api.ts`, `src/app/docs/page.tsx`
**Complexity:** Medium

---

### 7. Inspect a delivery and re-deliver it

**Context.** Deliveries list status, attempts and response codes, but not the request
body or response, and there is no way to retry a failed delivery from the UI.

**Acceptance criteria**
- [ ] Expanding a delivery shows the event id and (once available) the response body/error.
- [ ] A "Re-deliver" button calls the documented retry endpoint.
- [ ] Failed deliveries are visually distinct and announced.

**Files:** `src/components/webhooks-manager.tsx`, `src/lib/api.ts`
**Complexity:** High

---

### 8. Persist the wallet choice and reconnect silently

**Context.** `localStorage` already stores the session, but the wallet module is
re-initialised with no active wallet and the user must reconnect after every refresh.

**Acceptance criteria**
- [ ] The previously selected wallet is re-initialised on load and reconnected if the
      extension still authorises it.
- [ ] If reconnection fails the button returns to a clean "Connect" state without error spam.
- [ ] A "disconnect" clears the persisted choice.

**Files:** `src/lib/wallet.tsx`, `src/components/wallet-menu.tsx`
**Complexity:** Medium

---

### 9. Show the connected account's XLM balance

**Context.** Before funding or signing, users want to know their balance. It is not
shown anywhere.

**Acceptance criteria**
- [ ] After connect, the menu shows the account balance and a "funded / unfunded" state.
- [ ] Unfunded accounts surface the friendbot helper inline.
- [ ] Refresh button; loading, error and empty states handled.

**Files:** `src/lib/wallet.tsx`, `src/components/wallet-menu.tsx`, `src/components/friendbot-helper.tsx`
**Complexity:** Medium

---

### 10. Let the friendbot helper fund an arbitrary address

**Context.** The helper currently funds the connected address only. Users often want to
fund a freshly generated or pasted address without connecting a wallet.

**Acceptance criteria**
- [ ] The input accepts a pasted `G…` address and validates its checksum/format.
- [ ] Success links to stellar.expert for the funded account.
- [ ] Rate-limit / "already funded" responses show a friendly message.

**Files:** `src/components/friendbot-helper.tsx`, `src/lib/format.ts`
**Complexity:** Trivial

---

### 11. Global toast notifications for mutations

**Context.** Create/delete/increment errors are shown inline only, so failures far down
the page are missed. A single non-blocking notification channel would improve feedback.

**Acceptance criteria**
- [ ] A lightweight toast provider is mounted in `providers.tsx`.
- [ ] Success and error toasts are `aria-live` and auto-dismiss (errors persist).
- [ ] Existing `useMutation` calls emit toasts via `onSuccess`/`onError`.

**Files:** `src/app/providers.tsx`, `src/components/register-contract.tsx`, `src/components/counter-panel.tsx`, `src/components/webhooks-manager.tsx`
**Complexity:** Medium

---

### 12. Trap focus inside the wallet modal and restore it on close

**Context.** The wallet modal renders as a dialog but Tab can escape to the page behind
it, which is an accessibility bug.

**Acceptance criteria**
- [ ] Focus is moved into the dialog on open and cycled within it while open.
- [ ] `Esc` closes the dialog and focus returns to the trigger.
- [ ] Verified with a Playwright keyboard test.

**Files:** `src/components/wallet-menu.tsx`, `tests/smoke.spec.ts`
**Complexity:** Medium

---

### 13. Add unit tests for `lib/format` and `lib/api`

**Context.** Only an end-to-end smoke test exists. Pure helpers (truncation, relative
time, base64 decoding, query building, zod parsing) are cheap to unit test and prone to
regressions.

**Acceptance criteria**
- [ ] Vitest is configured with a `unit` script and a jsdom environment where needed.
- [ ] `format.ts` and `api.ts` reach meaningful coverage (edge cases: empty input, invalid base64, error shapes).
- [ ] CI runs unit tests before the build.

**Files:** `package.json`, `src/lib/format.ts`, `src/lib/api.ts`, `vitest.config.ts`, `.github/workflows/ci.yml`
**Complexity:** Medium

---

### 14. Add request timeout and exponential backoff to the API client

**Context.** A hung API call leaves views spinning forever. `request()` in `src/lib/api.ts`
has no timeout and TanStack Query retries blindly.

**Acceptance criteria**
- [ ] `request()` aborts after a configurable timeout and throws a typed `ApiError`.
- [ ] Retries use exponential backoff with jitter for 5xx/network errors only.
- [ ] Timeouts are disabled for mutations.

**Files:** `src/lib/api.ts`, `src/app/providers.tsx`
**Complexity:** Medium

---

### 15. Paginate the registered-contracts list

**Context.** `GET /contracts` and `/events` return a cursor but the home page loads only
the first page, so older contracts are unreachable.

**Acceptance criteria**
- [ ] "Load more" appends the next page using `next_cursor`.
- [ ] The button is hidden when there is no cursor and shows a loading state.
- [ ] Newest-first ordering is preserved.

**Files:** `src/app/page.tsx`, `src/components/contract-list.tsx`, `src/lib/api.ts`
**Complexity:** Medium

---

### 16. Event filters (name, topic, ledger range)

**Context.** The contract page streams all events. The API already supports `name`,
`topic`, `start_ledger` and `end_ledger` filters that the UI does not expose.

**Acceptance criteria**
- [ ] A filter bar lets users set event name, topic substring and a ledger range.
- [ ] Filters are reflected in the query key and the URL query string.
- [ ] Filters are keyboard accessible and reset cleanly.

**Files:** `src/app/contracts/[id]/page.tsx`, `src/components/event-list.tsx`, `src/lib/api.ts`
**Complexity:** High

---

### 17. Virtualize long event and delivery lists

**Context.** A busy contract can stream thousands of events; rendering them all on every
poll causes jank.

**Acceptance criteria**
- [ ] Event and delivery lists render only visible rows (windowing).
- [ ] Scroll position and keyboard navigation keep working.
- [ ] A comment documents the chosen library (or the hand-rolled approach).

**Files:** `src/components/event-list.tsx`, `src/components/webhooks-manager.tsx`
**Complexity:** Medium

---

### 18. Per-page Open Graph metadata for contracts and events

**Context.** Contract and event pages are shareable links but inherit the root metadata,
so previews show a generic title.

**Acceptance criteria**
- [ ] `/contracts/[id]` and `/events/[id]` produce dynamic `title`, `description` and OG tags.
- [ ] Metadata generation does not leak API errors; falls back to a generic title.
- [ ] Verified with `curl` against the built server.

**Files:** `src/app/contracts/[id]/page.tsx`, `src/app/events/[id]/page.tsx`, `src/app/layout.tsx`
**Complexity:** Medium

---

### 19. Light / dark / system theme toggle

**Context.** The app is dark-only. A theme toggle with system preference is a common
expectation and the Tailwind v4 `@theme` tokens make it straightforward.

**Acceptance criteria**
- [ ] Toggle offers light, dark and system; choice persists in `localStorage`.
- [ ] No flash of the wrong theme on load.
- [ ] Colours come from theme tokens, not hard-coded hex values in components.

**Files:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/site-header.tsx`
**Complexity:** Medium

---

### 20. Replace spinners with layout-stable skeletons

**Context.** Lists and metadata cards collapse then expand when data arrives, causing
layout shift. Skeletons keep the page stable.

**Acceptance criteria**
- [ ] `ContractList`, the contract metadata card and `EventList` render skeleton placeholders.
- [ ] Skeletons match the final layout dimensions (no cumulative layout shift).
- [ ] `prefers-reduced-motion` disables skeleton animation.

**Files:** `src/components/states.tsx`, `src/components/contract-list.tsx`, `src/components/event-list.tsx`
**Complexity:** Medium

---

### 21. Add an interactive "try it" panel to the docs page

**Context.** `/docs` shows static curl examples. A small live panel that calls `/health`
and `/contracts` against the configured `NEXT_PUBLIC_API_URL` helps users verify setup.

**Acceptance criteria**
- [ ] The panel runs `getHealth` / `getContracts` on demand and shows the JSON response.
- [ ] Errors are shown readably; the request is cancellable.
- [ ] The page remains a server component except for the interactive island.

**Files:** `src/app/docs/page.tsx`, `src/components/states.tsx`
**Complexity:** Medium

---

### 22. Document HMAC webhook signature verification

**Context.** Deliveries are described as HMAC-signed, but the docs page does not show how
a consumer verifies the signature, so integrators guess.

**Acceptance criteria**
- [ ] `/docs` includes a short section with a verification example (Node + curl) and the header name.
- [ ] The example matches what the API/indexer actually sends (link the source of truth).
- [ ] The webhook secret is noted as write-only and shown only at creation time.

**Files:** `src/app/docs/page.tsx`, `README.md`
**Complexity:** Trivial

---

### 23. Add `prettier --check` to CI

**Context.** Formatting is enforced locally via `pnpm format` but CI never checks it, so
unformatted code can land.

**Acceptance criteria**
- [ ] CI runs `pnpm format:check` and fails on unformatted files.
- [ ] `.prettierignore` excludes `.next`, `node_modules` and `src/bindings`.
- [ ] The contributing guide references the new check.

**Files:** `.github/workflows/ci.yml`, `.prettierignore`, `CONTRIBUTING.md`
**Complexity:** Trivial

---

### 24. Scaffold a 404 / not-found experience

**Context.** Unknown routes and malformed contract/event ids fall through to the default
Next.js 404, which is unstyled and offers no way back.

**Acceptance criteria**
- [ ] A custom `not-found.tsx` matches the app theme and links home.
- [ ] Contract/event pages show a friendly "not found" state (not a raw error) for a 404 API response.
- [ ] Covered by a Playwright assertion.

**Files:** `src/app/not-found.tsx`, `src/app/contracts/[id]/page.tsx`, `src/app/events/[id]/page.tsx`, `tests/smoke.spec.ts`
**Complexity:** Trivial

---

### 25. Internationalisation scaffolding (English + one more language)

**Context.** The UI is English-only. Setting up an i18n layer now avoids hard-coding
strings into every component later.

**Acceptance criteria**
- [ ] A minimal message catalogue and `t()` helper are introduced, defaulting to English.
- [ ] At least the header, home and empty/error states use the catalogue.
- [ ] Missing keys fall back to the key rather than rendering blank.

**Files:** `src/lib/i18n.ts`, `src/app/layout.tsx`, `src/components/site-header.tsx`, `src/app/page.tsx`
**Complexity:** High

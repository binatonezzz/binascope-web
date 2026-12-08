# Contributing to SorobanScope Web

Thanks for your interest in improving SorobanScope Web! This document explains how to
set up the project, the conventions we follow, and how to get a change merged.

## Code of conduct

This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md). By
participating you are expected to uphold it. Report unacceptable behaviour to the
maintainers listed in [SECURITY.md](./SECURITY.md).

## Getting started

Requirements:

- **Node.js 20+** (LTS recommended)
- **pnpm 12+** (enable with `corepack enable pnpm`)
- A modern browser (Chrome, Firefox or Safari)

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The app runs on <http://localhost:3000> and talks to a SorobanScope API at
`NEXT_PUBLIC_API_URL` (defaults to `http://localhost:3001`). The API is a separate
repository; for UI-only work point it at any compatible instance or mock it.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/app` | Next.js App Router routes and layouts |
| `src/components` | Reusable React components |
| `src/lib` | API client, config, formatting, wallet + Soroban helpers |
| `src/bindings` | Generated Soroban TypeScript contract bindings (committed) |
| `tests` | Playwright end-to-end tests |

See the [README](./README.md) for a fuller description.

## Before you open a pull request

Run the full local check suite:

```bash
pnpm lint        # ESLint (flat config)
pnpm typecheck   # tsc --noEmit
pnpm build       # Next.js production build
pnpm test        # Playwright smoke test
```

All four must pass. CI runs the same commands on every pull request.

## Commit conventions

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `chore`, `ci`.

Examples:

- `feat(webhooks): show delivery attempts`
- `fix(events): keep newest first while polling`
- `docs: document friendbot helper`

Keep commits small and focused. One logical change per commit.

## Coding style

- TypeScript is required and `strict` mode is on. Avoid `any`; prefer `unknown` plus
  narrowing.
- Formatting is enforced by Prettier. Run `pnpm format` before committing.
- Prefer function components and hooks. Client-side interactivity must be explicitly
  marked with `"use client"`.
- Every data view needs **loading**, **error** and **empty** states.
- Keep UI responsive and keyboard accessible; interactive elements need focus styles
  and, where relevant, ARIA labels.

## Adding a contract binding

Bindings are generated with the Stellar CLI and vendored into `src/bindings`. See the
"Contract bindings" section of the [README](./README.md) for the exact regeneration
command. They are excluded from ESLint but type-checked as part of `pnpm build`.

## Testing

- End-to-end tests live in `tests/` and run with Playwright.
- Mock the wallet and API with `page.route`; never depend on live testnet in tests.
- Install browsers once with `pnpm exec playwright install`.

## Reporting bugs and requesting features

Use the issue templates in `.github/ISSUE_TEMPLATE`. If you are looking for something
to work on, browse [`ISSUES.md`](./ISSUES.md) and the `good first issue` label.

## Security

Do **not** open a public issue for security problems. Follow the process in
[SECURITY.md](./SECURITY.md).

## License

By contributing you agree that your contributions are licensed under the
[Apache License 2.0](./LICENSE).

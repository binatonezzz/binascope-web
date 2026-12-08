# Security Policy

## Supported versions

SorobanScope Web is in early development. Security fixes are applied to the latest
`main` branch. Older commits and tags are not supported.

## Reporting a vulnerability

**Please do not report security vulnerabilities through public GitHub issues,
discussions, or pull requests.**

Instead, report them privately:

1. Use GitHub's [private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)
   ("Report a vulnerability" under the **Security** tab), **or**
2. Email the maintainers at `security@sorobanscope.dev`.

Please include:

- A description of the issue and its impact.
- Steps to reproduce, or a proof of concept.
- The affected version/commit and environment (browser, network).
- Any suggested remediation.

## What to expect

- **Acknowledgement** within 3 business days.
- **Triage and severity assessment** within 7 business days.
- We will keep you informed of progress and credit you in the advisory unless you ask
  to remain anonymous.

Please give us a reasonable window to release a fix before any public disclosure.

## Scope

In scope:

- The web frontend in this repository (Next.js app, wallet integration, Soroban
  transaction construction).
- Handling of authentication tokens, secrets and user data in the browser.

Out of scope:

- The SorobanScope API/indexer (report to that repository's security process).
- The Stellar network, RPC providers, or third-party wallets.
- Issues that require a compromised browser, malicious extension or physical access.

## Handling of secrets

- Never commit secrets, API keys or private keys. `.env*` files (except
  `.env.example`) are git-ignored.
- Wallet signing happens client-side; private keys never leave the user's wallet.

Thank you for helping keep SorobanScope and its users safe.

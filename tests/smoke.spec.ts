import { test, expect, type Page } from "@playwright/test";

/**
 * End-to-end smoke test.
 *
 * The SorobanScope API and the wallet are mocked with `page.route`, so this
 * runs hermetically against the built Next server: no indexer, no RPC and no
 * browser wallet extension are required.
 */

const API_ORIGIN = /^http:\/\/localhost:3001\//;

const CONTRACT_ID = "CC44KTUVSOBTO24OXDAHLYAWLFIXBRQZVWYEG4FMBWPUZ3M55BJ2XASJ";
const OWNER = "GBZXN7PIRZGNMHGA7MUUUF4GWPY5AYPV6LY4UV2GL6VJGIQRXFDNMADI";
const TX_HASH = "b9f6d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0f0d0";

const contract = {
  id: "1",
  contractId: CONTRACT_ID,
  name: "Counter",
  sourceUrl: "https://github.com/sorobanscope/counter",
  wasmHash: "a".repeat(64),
  owner: OWNER,
  registeredAtLedger: 1000,
  updatedAtLedger: 1200,
  active: true,
  entryId: 1,
};

const event = {
  id: "evt-1",
  contractId: CONTRACT_ID,
  ledger: 1200,
  ledgerClosedAt: "2026-01-01T00:00:00.000Z",
  txHash: TX_HASH,
  inSuccessfulContractCall: true,
  type: "contract",
  eventName: "increment",
  topics: { symbol: "increment" },
  data: { old: "1", new: "2" },
  rawTopics: ["AAAAFA==", "AAAAAg=="],
  rawValue: "AAAADQAAAAEAAAAC",
  decoded: true,
};

async function mockApi(page: Page): Promise<void> {
  // The counter panel performs a live Soroban RPC simulation; fail it fast so
  // the smoke test stays hermetic and offline.
  await page.route(/soroban-testnet\.stellar\.org/, (route) =>
    route.fulfill({ status: 503, json: { error: "RPC mocked in tests" } }),
  );

  await page.route(API_ORIGIN, async (route) => {
    const { pathname } = new URL(route.request().url());

    if (pathname === "/api/health") {
      return route.fulfill({
        json: { status: "ok", database: "up", uptimeSeconds: 12, timestamp: "2026-01-01T00:00:00.000Z" },
      });
    }
    if (pathname === "/api/contracts") {
      return route.fulfill({ json: [contract] });
    }
    if (pathname === `/api/contracts/${CONTRACT_ID}`) {
      return route.fulfill({
        json: {
          ...contract,
          stats: {
            eventCount: 1,
            latestLedger: 1200,
            eventNames: [{ eventName: "increment", count: 1 }],
          },
        },
      });
    }
    if (pathname === "/api/events") {
      return route.fulfill({ json: { data: [event], nextCursor: null, hasMore: false } });
    }
    if (pathname === `/api/events/${event.id}`) {
      return route.fulfill({ json: event });
    }
    return route.fulfill({ status: 404, json: { error: `Unmocked route: ${pathname}` } });
  });
}

test("browse contracts, search, and inspect a decoded event", async ({ page }) => {
  await mockApi(page);

  // 1. Home loads with a visible network badge and the (mocked) contracts list.
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Explore Soroban contracts/i })).toBeVisible();
  await expect(page.getByTestId("network-badge")).toContainText(/Testnet/i);
  await expect(page.getByTestId("contract-list")).toContainText("Counter");
  // The wallet connect control is present (wallet calls are mocked / never made).
  await expect(page.getByTestId("connect-wallet")).toBeVisible();

  // 2. Search by contract id navigates to the contract page.
  await page.getByTestId("contract-search-input").fill(CONTRACT_ID);
  await page.getByTestId("contract-search-submit").click();
  await expect(page).toHaveURL(new RegExp(`/contracts/${CONTRACT_ID}$`));
  await expect(page.getByRole("heading", { name: "Contract" })).toBeVisible();
  await expect(page.getByText(CONTRACT_ID, { exact: true })).toBeVisible();

  // 3. The live event stream renders the decoded event.
  await expect(page.getByTestId("event-list")).toContainText("increment");

  // 4. Open the event detail page.
  await page.getByTestId("event-row").first().getByRole("link").first().click();
  await expect(page).toHaveURL(new RegExp(`/events/${event.id}$`));
  await expect(page.getByRole("heading", { name: "increment" })).toBeVisible();
  await expect(page.getByTestId("tx-status")).toHaveAttribute("data-status", "success");
  await expect(page.getByText("Decoded arguments")).toBeVisible();

  // 5. Toggle the raw XDR viewer.
  await expect(page.getByTestId("raw-xdr-content")).toHaveCount(0);
  await page.getByTestId("raw-xdr-toggle").click();
  await expect(page.getByTestId("raw-xdr-content")).toBeVisible();
  await expect(page.getByTestId("raw-xdr-content")).toContainText("AAAAFA==");
  await expect(page.getByTestId("raw-xdr-content")).toContainText("AAAADQAAAAEAAAAC");
});

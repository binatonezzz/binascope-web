/**
 * Network + deployment configuration.
 *
 * The app defaults to **testnet** and always renders a visible network badge so
 * a user can never confuse a testnet explorer session with a mainnet one. The
 * active network is selected at build time via `NEXT_PUBLIC_NETWORK` and falls
 * back to `testnet` for any unrecognised value.
 */

export type NetworkId = "testnet" | "mainnet";

export interface NetworkConfig {
  id: NetworkId;
  /** Short, human readable label rendered in the network badge. */
  label: string;
  networkPassphrase: string;
  rpcUrl: string;
  /** Base URL for stellar.expert, without a trailing slash. */
  explorerBase: string;
  /** Friendbot endpoint, or `null` on networks that do not run one. */
  friendbotUrl: string | null;
  contracts: {
    registry: string;
    counter: string;
    tokenEvents: string;
    /** A Stellar Asset Contract (SAC) token used by the demo/test contracts. */
    testSacToken: string;
  };
}

const TESTNET: NetworkConfig = {
  id: "testnet",
  label: "Testnet",
  networkPassphrase: "Test SDF Network ; September 2015",
  rpcUrl: "https://soroban-testnet.stellar.org",
  explorerBase: "https://stellar.expert/explorer/testnet",
  friendbotUrl: "https://friendbot.stellar.org",
  contracts: {
    registry: "CBLDZCP2KRL5HZCFTK3SLZBEP7DBY7WRG6VXJFVTKQKNFA3CFG7U63LQ",
    counter: "CC44KTUVSOBTO24OXDAHLYAWLFIXBRQZVWYEG4FMBWPUZ3M55BJ2XASJ",
    tokenEvents: "CAXHLLPH6NUGJ2GZCUYRHJT32TJX6MXK32V6T3NCFZ3B3ZWUQSCFQQIZ",
    testSacToken: "CAVK3LOCQBQPUHOEQQLWWDIOPWEEAET53VBXEICEVDP3UUNHCEA5SL43",
  },
};

/**
 * Mainnet is a placeholder: the SorobanScope demo contracts are only deployed
 * to testnet. The IDs below are intentionally non-functional placeholders so a
 * mainnet build cannot accidentally call a real contract.
 */
const PLACEHOLDER_CONTRACT = "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2KM";

const MAINNET: NetworkConfig = {
  id: "mainnet",
  label: "Mainnet",
  networkPassphrase: "Public Global Stellar Network ; September 2015",
  rpcUrl: "https://soroban-mainnet.stellar.org",
  explorerBase: "https://stellar.expert/explorer/public",
  friendbotUrl: null,
  contracts: {
    registry: PLACEHOLDER_CONTRACT,
    counter: PLACEHOLDER_CONTRACT,
    tokenEvents: PLACEHOLDER_CONTRACT,
    testSacToken: PLACEHOLDER_CONTRACT,
  },
};

export const NETWORKS: Record<NetworkId, NetworkConfig> = {
  testnet: TESTNET,
  mainnet: MAINNET,
};

export const ALL_NETWORKS: NetworkConfig[] = [TESTNET, MAINNET];

function resolveNetworkId(): NetworkId {
  const raw = process.env.NEXT_PUBLIC_NETWORK?.trim().toLowerCase();
  if (raw === "mainnet" || raw === "public") return "mainnet";
  return "testnet";
}

export const networkId: NetworkId = resolveNetworkId();
export const network: NetworkConfig = NETWORKS[networkId];

/** Origin of the SorobanScope REST API, without a trailing slash. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:3001").replace(
  /\/+$/,
  "",
);

/** The API mounts every route under a global `/api` prefix. */
export const API_PREFIX = "/api";

/** Fully-qualified base URL (origin + `/api`) used for every request. */
export const API_BASE = `${API_URL}${API_PREFIX}`;

/** Default page size used for every paginated list view. */
export const DEFAULT_PAGE_SIZE = 20;

/** How often (ms) contract event views poll the API for new events. */
export const EVENT_POLL_INTERVAL_MS = 5_000;

export function explorerAccountUrl(account: string): string {
  return `${network.explorerBase}/account/${account}`;
}

export function explorerContractUrl(contractId: string): string {
  return `${network.explorerBase}/contract/${contractId}`;
}

export function explorerTxUrl(txHash: string): string {
  return `${network.explorerBase}/tx/${txHash}`;
}

export function explorerLedgerUrl(ledger: number): string {
  return `${network.explorerBase}/ledger/${ledger}`;
}

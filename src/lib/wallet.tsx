"use client";

/**
 * Wallet connection via Stellar Wallets Kit.
 *
 * Freighter, xBull, Albedo and Lobstr are all supported. The kit is loaded with
 * a dynamic `import()` so it never runs during server rendering (the wallet
 * modules touch `window` / browser extension APIs at import time).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { network, networkId } from "@/lib/config";

const STORAGE_KEY = "sorobanscope:wallet";

export interface WalletOption {
  /** Module id understood by Stellar Wallets Kit's `setWallet`. */
  id: string;
  name: string;
  url: string;
}

/** Freighter's module id is `varial` (Freighter was folded into Varial). */
export const WALLET_OPTIONS: WalletOption[] = [
  { id: "varial", name: "Freighter", url: "https://www.freighter.app" },
  { id: "xbull", name: "xBull", url: "https://xbull.app" },
  { id: "albedo", name: "Albedo", url: "https://albedo.link" },
  { id: "lobstr", name: "Lobstr", url: "https://lobstr.co" },
];

export interface WalletAvailability {
  id: string;
  name: string;
  isAvailable: boolean;
  url: string;
}

interface SignedTransaction {
  signedTxXdr: string;
  signerAddress?: string;
}

interface SignedAuthEntry {
  signedAuthEntry: string;
  signerAddress?: string;
}

interface KitApi {
  init(params: { modules: unknown[]; selectedWalletId?: string; network?: string }): void;
  setWallet(id: string): void;
  setNetwork(network: string): void;
  getAddress(): Promise<{ address: string }>;
  fetchAddress(): Promise<{ address: string }>;
  signTransaction(
    xdr: string,
    opts?: { networkPassphrase?: string; address?: string },
  ): Promise<SignedTransaction>;
  signAuthEntry(
    authEntry: string,
    opts?: { networkPassphrase?: string; address?: string },
  ): Promise<SignedAuthEntry>;
  disconnect(): Promise<void>;
  refreshSupportedWallets(): Promise<WalletAvailability[]>;
}

let kitPromise: Promise<KitApi> | null = null;

async function loadKit(): Promise<KitApi> {
  if (!kitPromise) {
    kitPromise = (async () => {
      const [sdk, freighter, xbull, albedo, lobstr] = await Promise.all([
        import("@creit.tech/stellar-wallets-kit/sdk"),
        import("@creit.tech/stellar-wallets-kit/modules/freighter"),
        import("@creit.tech/stellar-wallets-kit/modules/xbull"),
        import("@creit.tech/stellar-wallets-kit/modules/albedo"),
        import("@creit.tech/stellar-wallets-kit/modules/lobstr"),
      ]);
      const kit = sdk.StellarWalletsKit as unknown as KitApi;
      kit.init({
        modules: [
          new freighter.FreighterModule(),
          new xbull.xBullModule(),
          new albedo.AlbedoModule(),
          new lobstr.LobstrModule(),
        ],
        network: network.networkPassphrase,
      });
      return kit;
    })();
  }
  return kitPromise;
}

interface WalletContextValue {
  address: string | null;
  activeWalletId: string | null;
  isConnecting: boolean;
  error: string | null;
  wallets: WalletOption[];
  availability: WalletAvailability[];
  connect(walletId: string): Promise<void>;
  disconnect(): Promise<void>;
  signTransaction(xdr: string): Promise<SignedTransaction>;
  signAuthEntry(authEntry: string): Promise<SignedAuthEntry>;
  clearError(): void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

interface StoredSession {
  walletId: string;
  address: string;
}

function readStoredSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (parsed.walletId && parsed.address) {
      return { walletId: parsed.walletId, address: parsed.address };
    }
  } catch {
    /* ignore malformed storage */
  }
  return null;
}

function writeStoredSession(session: StoredSession | null): void {
  if (typeof window === "undefined") return;
  try {
    if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore storage failures (private mode, quota) */
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<WalletAvailability[]>([]);
  const restored = useRef(false);

  // Restore a previous session (address only; signing reconnects the wallet).
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const stored = readStoredSession();
    if (stored) {
      setActiveWalletId(stored.walletId);
      setAddress(stored.address);
    }
  }, []);

  // Probe which wallets are installed, best-effort.
  useEffect(() => {
    let cancelled = false;
    loadKit()
      .then((kit) => kit.refreshSupportedWallets())
      .then((wallets) => {
        if (!cancelled && wallets.length) setAvailability(wallets);
      })
      .catch(() => {
        /* availability is best-effort; the picker falls back to the static list */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const connect = useCallback(async (walletId: string) => {
    setIsConnecting(true);
    setError(null);
    try {
      const kit = await loadKit();
      kit.setWallet(walletId);
      const { address: fetched } = await kit.fetchAddress();
      if (!fetched) throw new Error("The wallet did not return an address.");
      setAddress(fetched);
      setActiveWalletId(walletId);
      writeStoredSession({ walletId, address: fetched });
    } catch (cause) {
      setError(errorText(cause));
      throw cause;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      const kit = await loadKit();
      await kit.disconnect();
    } catch {
      /* disconnecting a module without a transport should not surface an error */
    }
    setAddress(null);
    setActiveWalletId(null);
    setError(null);
    writeStoredSession(null);
  }, []);

  const signTransaction = useCallback(async (xdr: string): Promise<SignedTransaction> => {
    const kit = await loadKit();
    const active = readStoredSession();
    return kit.signTransaction(xdr, {
      networkPassphrase: network.networkPassphrase,
      address: active?.address,
    });
  }, []);

  const signAuthEntry = useCallback(async (authEntry: string): Promise<SignedAuthEntry> => {
    const kit = await loadKit();
    const active = readStoredSession();
    return kit.signAuthEntry(authEntry, {
      networkPassphrase: network.networkPassphrase,
      address: active?.address,
    });
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<WalletContextValue>(
    () => ({
      address,
      activeWalletId,
      isConnecting,
      error,
      wallets: WALLET_OPTIONS,
      availability,
      connect,
      disconnect,
      signTransaction,
      signAuthEntry,
      clearError,
    }),
    [
      address,
      activeWalletId,
      isConnecting,
      error,
      availability,
      connect,
      disconnect,
      signTransaction,
      signAuthEntry,
      clearError,
    ],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within a <WalletProvider>.");
  return ctx;
}

/** The active network id, re-exported for convenience in client components. */
export const activeNetworkId = networkId;

function errorText(cause: unknown): string {
  if (cause instanceof Error) return cause.message;
  if (typeof cause === "string") return cause;
  if (cause && typeof cause === "object" && "message" in cause) {
    return String((cause as { message: unknown }).message);
  }
  return "Wallet connection failed.";
}

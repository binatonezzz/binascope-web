"use client";

/**
 * SEP-10 authentication for the authenticated (webhook) endpoints.
 *
 * Flow: request a challenge transaction → sign it with the connected wallet →
 * exchange the signed transaction for a JWT. The JWT is kept in `localStorage`
 * (and in memory) and attached as a bearer token to webhook requests.
 */
import { useCallback, useEffect, useState } from "react";
import { authChallenge, authVerify } from "@/lib/api";
import { useWallet } from "@/lib/wallet";

const JWT_STORAGE_KEY = "sorobanscope:jwt";

interface AuthState {
  token: string | null;
  account: string | null;
  isAuthenticating: boolean;
  error: string | null;
}

export interface AuthController extends AuthState {
  login(): Promise<void>;
  logout(): void;
}

function readToken(): { token: string; account: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(JWT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string; account?: string };
    if (parsed.token && parsed.account) return { token: parsed.token, account: parsed.account };
  } catch {
    /* ignore malformed storage */
  }
  return null;
}

export function useAuth(): AuthController {
  const { address, signTransaction } = useWallet();
  const [state, setState] = useState<AuthState>({
    token: null,
    account: null,
    isAuthenticating: false,
    error: null,
  });

  useEffect(() => {
    const stored = readToken();
    if (stored) setState((prev) => ({ ...prev, token: stored.token, account: stored.account }));
  }, []);

  const login = useCallback(async () => {
    if (!address) {
      setState((prev) => ({ ...prev, error: "Connect a wallet before signing in." }));
      return;
    }
    setState((prev) => ({ ...prev, isAuthenticating: true, error: null }));
    try {
      const challenge = await authChallenge(address);
      const { signedTxXdr } = await signTransaction(challenge.transaction);
      const session = await authVerify(address, signedTxXdr);
      window.localStorage.setItem(
        JWT_STORAGE_KEY,
        JSON.stringify({ token: session.token, account: session.account }),
      );
      setState({
        token: session.token,
        account: session.account,
        isAuthenticating: false,
        error: null,
      });
    } catch (cause) {
      setState((prev) => ({
        ...prev,
        isAuthenticating: false,
        error: cause instanceof Error ? cause.message : "Sign-in failed.",
      }));
    }
  }, [address, signTransaction]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(JWT_STORAGE_KEY);
    setState({ token: null, account: null, isAuthenticating: false, error: null });
  }, []);

  return { ...state, login, logout };
}

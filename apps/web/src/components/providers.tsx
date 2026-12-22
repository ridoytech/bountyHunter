"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "@bounty/shared";
import {
  loadSession,
  saveSession,
  type AuthSession,
} from "@/lib/auth-store";

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  session: AuthSession | null;
  authReady: boolean;
  setSession: (s: AuthSession | null) => void;
  refreshSession: () => void;
  signOut: () => void;
}

const AppContext = createContext<AppContextValue>({
  locale: "bn",
  setLocale: () => undefined,
  session: null,
  authReady: false,
  setSession: () => undefined,
  refreshSession: () => undefined,
  signOut: () => undefined,
});

export function useAppLocale() {
  return useContext(AppContext);
}

export function useAuth() {
  const ctx = useContext(AppContext);
  return {
    session: ctx.session,
    authReady: ctx.authReady,
    setSession: ctx.setSession,
    refreshSession: ctx.refreshSession,
    signOut: ctx.signOut,
  };
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1 },
        },
      }),
  );
  const [locale, setLocaleState] = useState<Locale>("bn");
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bh-locale");
      if (saved === "en" || saved === "bn") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore
    }
    setSessionState(loadSession());
    setAuthReady(true);
  }, []);

  function setLocale(next: Locale) {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("bh-locale", next);
    } catch {
      // ignore
    }
  }

  function setSession(next: AuthSession | null) {
    saveSession(next);
    setSessionState(next);
  }

  function refreshSession() {
    setSessionState(loadSession());
  }

  function signOut() {
    saveSession(null);
    setSessionState(null);
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider
        value={{
          locale,
          setLocale,
          session,
          authReady,
          setSession,
          refreshSession,
          signOut,
        }}
      >
        {children}
      </AppContext.Provider>
    </QueryClientProvider>
  );
}

"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Locale } from "@bounty/shared";

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const AppContext = createContext<AppContextValue>({
  locale: "bn",
  setLocale: () => undefined,
});

export function useAppLocale() {
  return useContext(AppContext);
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
  const [locale, setLocale] = useState<Locale>("bn");

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider value={{ locale, setLocale }}>
        {children}
      </AppContext.Provider>
    </QueryClientProvider>
  );
}

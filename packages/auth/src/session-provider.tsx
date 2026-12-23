"use client";

import {
  apiClient,
  configureApiClient,
  isApiError,
  setCsrfToken,
} from "@iona/api-client";
import {
  DEFAULT_LOCALE,
  type Locale,
  getStoredLocale,
  setStoredLocale,
} from "@iona/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { type CurrentUser, isStaffUser } from "./permissions";
import { getAppUrls } from "./urls";

export const SESSION_QUERY_KEY = ["auth", "me"] as const;

export interface SessionContextValue {
  user: CurrentUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isStaff: boolean;
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  refreshSession: () => Promise<CurrentUser | null>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export interface SessionProviderProps {
  children: ReactNode;
  apiBaseUrl?: string;
  defaultLocale?: Locale;
  onUnauthorized?: () => void;
}

async function fetchCurrentUser(): Promise<CurrentUser | null> {
  try {
    const res = await apiClient.get<CurrentUser>("/api/v1/me");
    return res.data;
  } catch (error) {
    if (isApiError(error) && error.isUnauthorized) {
      return null;
    }
    throw error;
  }
}

export function SessionProvider({
  children,
  apiBaseUrl,
  defaultLocale = DEFAULT_LOCALE,
  onUnauthorized,
}: SessionProviderProps) {
  const queryClient = useQueryClient();
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  // Sync persisted locale after mount to avoid hydration mismatches
  useEffect(() => {
    const stored = getStoredLocale(defaultLocale);
    setLocaleState(stored);
  }, [defaultLocale]);

  // Keep <html lang="..."> updated when locale switches
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    setStoredLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === "bn" ? "en" : "bn";
      setStoredLocale(next);
      return next;
    });
  }, []);

  // Configure shared API client once / on prop change
  useEffect(() => {
    configureApiClient({
      baseUrl: apiBaseUrl || getAppUrls().api,
      onUnauthorized: () => {
        queryClient.setQueryData(SESSION_QUERY_KEY, null);
        onUnauthorized?.();
      },
    });
  }, [apiBaseUrl, onUnauthorized, queryClient]);

  const { data: user = null, isLoading, refetch } = useQuery({
    queryKey: SESSION_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 60_000,
    retry: false,
  });

  const refreshSession = useCallback(async () => {
    const result = await refetch();
    return result.data ?? null;
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/api/v1/auth/logout");
    } finally {
      setCsrfToken(null);
      queryClient.setQueryData(SESSION_QUERY_KEY, null);
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth" });
    }
  }, [queryClient]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      isStaff: isStaffUser(user),
      locale,
      setLocale,
      toggleLocale,
      refreshSession,
      logout,
    }),
    [user, isLoading, locale, setLocale, toggleLocale, refreshSession, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used inside <SessionProvider>");
  }
  return ctx;
}

export function useCurrentUser(): CurrentUser | null {
  return useSession().user;
}

export function useLocale(): {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
} {
  const { locale, setLocale, toggleLocale } = useSession();
  return { locale, setLocale, toggleLocale };
}

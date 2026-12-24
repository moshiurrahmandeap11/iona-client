import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { parseApiError } from "./errors";
import { client as generatedClient } from "./generated/client.gen";

export const CSRF_COOKIE_NAME = "iona_csrf";
export const CSRF_HEADER_NAME = "X-CSRF-Token";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const AUTH_SKIP_REFRESH_PATHS = [
  "/api/v1/auth/refresh",
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/logout",
  "/api/v1/auth/csrf",
];

export interface ApiClientConfig {
  baseUrl?: string;
  onUnauthorized?: () => void;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _ionaRetried?: boolean;
  _ionaSkipRefresh?: boolean;
}

let configuredBaseUrl =
  (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API_URL : undefined) ||
  "http://localhost:8000";
let unauthorizedHandler: (() => void) | undefined;
let csrfInFlight: Promise<string | null> | null = null;
let refreshInFlight: Promise<boolean> | null = null;
let cachedCsrfToken: string | null = null;

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

export function getApiBaseUrl(): string {
  return normalizeBaseUrl(configuredBaseUrl);
}

export function setCsrfToken(token: string | null): void {
  cachedCsrfToken = token;
}

export function readCsrfCookie(): string | null {
  if (typeof document === "undefined") return cachedCsrfToken;
  const escaped = CSRF_COOKIE_NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  if (match?.[1]) {
    const value = decodeURIComponent(match[1]);
    cachedCsrfToken = value;
    return value;
  }
  return cachedCsrfToken;
}

/**
 * Shared Axios instance configured for Iona httpOnly cookies, CSRF double-submit,
 * single-flight 401 refresh, and normalized ApiError rejection.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: normalizeBaseUrl(configuredBaseUrl),
  withCredentials: true,
  timeout: 30_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export function configureApiClient(config: ApiClientConfig): void {
  if (config.baseUrl) {
    configuredBaseUrl = normalizeBaseUrl(config.baseUrl);
    apiClient.defaults.baseURL = configuredBaseUrl;
  }
  if (config.onUnauthorized !== undefined) {
    unauthorizedHandler = config.onUnauthorized;
  }
  generatedClient.setConfig({
    axios: apiClient,
    baseURL: getApiBaseUrl(),
    withCredentials: true,
  });
}

// Wire generated OpenAPI SDK to the shared Axios instance immediately on import
generatedClient.setConfig({
  axios: apiClient,
  baseURL: getApiBaseUrl(),
  withCredentials: true,
});

export async function ensureCsrfToken(forceRefresh = false): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (!forceRefresh) {
    const existing = readCsrfCookie();
    if (existing) return existing;
  }

  if (csrfInFlight) return csrfInFlight;

  csrfInFlight = axios
    .get<{ csrf_token?: string }>(`${getApiBaseUrl()}/api/v1/auth/csrf`, {
      withCredentials: true,
      headers: { Accept: "application/json" },
    })
    .then((res) => {
      const token = res.data?.csrf_token ?? readCsrfCookie() ?? null;
      cachedCsrfToken = token;
      return token;
    })
    .catch(() => null)
    .finally(() => {
      csrfInFlight = null;
    });

  return csrfInFlight;
}

async function performSingleFlightRefresh(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const csrfToken = await ensureCsrfToken();
      const headers: Record<string, string> = {
        Accept: "application/json",
        "Content-Type": "application/json",
      };
      if (csrfToken) {
        headers[CSRF_HEADER_NAME] = csrfToken;
      }

      const res = await axios.post<{ csrf_token?: string }>(
        `${getApiBaseUrl()}/api/v1/auth/refresh`,
        {},
        {
          withCredentials: true,
          headers,
        },
      );

      if (res.data?.csrf_token) {
        cachedCsrfToken = res.data.csrf_token;
      }
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function shouldSkipRefresh(url: string | undefined): boolean {
  if (!url) return false;
  return AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  const method = (config.method ?? "GET").toUpperCase();
  if (UNSAFE_METHODS.has(method) && typeof window !== "undefined") {
    const isCsrfCall = (config.url ?? "").includes("/api/v1/auth/csrf");
    if (!isCsrfCall) {
      const token = readCsrfCookie() ?? (await ensureCsrfToken());
      if (token) {
        config.headers.set(CSRF_HEADER_NAME, token);
      }
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalConfig &&
      !originalConfig._ionaRetried &&
      !originalConfig._ionaSkipRefresh &&
      !shouldSkipRefresh(originalConfig.url) &&
      typeof window !== "undefined"
    ) {
      originalConfig._ionaRetried = true;
      const refreshed = await performSingleFlightRefresh();
      if (refreshed) {
        return apiClient.request(originalConfig);
      }
      unauthorizedHandler?.();
    }

    return Promise.reject(parseApiError(error));
  },
);

export { performSingleFlightRefresh as refreshSessionToken };

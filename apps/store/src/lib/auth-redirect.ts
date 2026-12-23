import { getAppUrls } from "@iona/auth";

/**
 * Validates a redirect / returnTo target so auth flows only ever redirect to
 * relative paths or trusted Iona app origins (store, admin, dashboard).
 */
export function resolveSafeReturnTo(raw: string | null | undefined, fallback = "/"): string {
  if (!raw) return fallback;
  const value = raw.trim();
  if (!value) return fallback;

  // Relative same-origin path (block protocol-relative "//evil.com")
  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  try {
    const target = new URL(value);
    const urls = getAppUrls();
    const allowedOrigins = new Set(
      [urls.store, urls.admin, urls.dashboard].map((u) => new URL(u).origin),
    );
    if (allowedOrigins.has(target.origin)) {
      return target.toString();
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

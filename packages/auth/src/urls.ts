export interface AppUrls {
  store: string;
  admin: string;
  dashboard: string;
  api: string;
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export function getAppUrls(): AppUrls {
  return {
    store: trimSlash(process.env.NEXT_PUBLIC_STORE_URL || "http://localhost:4050"),
    admin: trimSlash(process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:4051"),
    dashboard: trimSlash(process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:4052"),
    api: trimSlash(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"),
  };
}

export function buildLoginUrl(returnTo?: string): string {
  const { store } = getAppUrls();
  if (!returnTo) return `${store}/login`;
  const params = new URLSearchParams({ next: returnTo });
  return `${store}/login?${params.toString()}`;
}

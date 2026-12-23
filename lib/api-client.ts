const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");

async function getAuthToken(): Promise<string> {
  const res = await fetch("/api/auth/token", {
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Unable to get an auth token. Please sign in again.");
  }

  const data = (await res.json()) as { token?: string };
  if (!data.token) {
    throw new Error("Unable to get an auth token. Please sign in again.");
  }
  return data.token;
}

type ApiResult<T> = { success?: boolean; data?: T; message?: string; meta?: unknown };

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const body = (await res.json().catch(() => ({}))) as ApiResult<T> & { error?: string };
  if (!res.ok) {
    throw new Error(body.message || body.error || "Request failed.");
  }
  return body;
}

export async function publicApiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const body = (await res.json().catch(() => ({}))) as ApiResult<T> & { error?: string };
  if (!res.ok) {
    throw new Error(body.message || body.error || "Request failed.");
  }
  return body;
}

export function getApiBaseUrl() {
  return API_BASE;
}

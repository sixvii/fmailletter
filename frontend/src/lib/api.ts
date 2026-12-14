const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const TOKEN_KEY = "auth_token";

type RequestOptions = RequestInit & {
  auth?: boolean;
};

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

let apiWarmup: Promise<void> | null = null;

export function warmupApi(): Promise<void> {
  if (!apiWarmup) {
    apiWarmup = fetch(`${API_BASE}/health`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`API health check failed (${response.status})`);
        }
      })
      .finally(() => {
        apiWarmup = null;
      });
  }

  return apiWarmup;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const token = getAuthToken();
  const requestHeaders = new Headers(headers);

  if (typeof rest.body === "string" && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (auth && token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(body?.message || "Request failed", response.status);
  }

  return body as T;
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const body = await response.json();
  if (!response.ok) {
    const details = body?.error ? `: ${body.error}` : "";
    throw new Error(`${body?.message || "Upload failed"}${details}`);
  }

  return body as T;
}

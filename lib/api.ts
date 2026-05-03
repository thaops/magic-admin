const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

async function request<T = unknown>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const token = getToken();
  const isFormData = body instanceof FormData;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null as T;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return data as T;
}

export const api = {
  get:    <T = unknown>(path: string)                      => request<T>("GET",    path),
  post:   <T = unknown>(path: string, body: unknown)       => request<T>("POST",   path, body),
  put:    <T = unknown>(path: string, body: unknown)       => request<T>("PUT",    path, body),
  patch:  <T = unknown>(path: string, body: unknown)       => request<T>("PATCH",  path, body),
  delete: <T = unknown>(path: string)                      => request<T>("DELETE", path),
  upload: <T = unknown>(path: string, form: FormData)      => request<T>("POST",   path, form),
};

export const fetcher = <T = unknown>(path: string) => api.get<T>(path);

// ── Auth helpers ─────────────────────────────────────────────────────────────

export function saveToken(token: string) {
  localStorage.setItem("admin_token", token);
  // Also set a cookie so proxy.ts can check auth
  document.cookie = `admin_token=${token}; path=/; max-age=${7 * 24 * 3600}; SameSite=Strict`;
}

export function clearToken() {
  localStorage.removeItem("admin_token");
  document.cookie = "admin_token=; path=/; max-age=0";
}

export function hasToken(): boolean {
  return !!getToken();
}

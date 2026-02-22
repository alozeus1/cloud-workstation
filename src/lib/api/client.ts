/**
 * API Client — typed fetch wrapper with auth placeholder.
 * Swap BASE_URL and add real JWT headers when backend is ready.
 *
 * RUNBOOK: To connect to real backend:
 *  1. Set NEXT_PUBLIC_API_URL in .env.local
 *  2. Replace getToken() with your real auth token provider
 *  3. Remove the mock delay / mock data returns from page-level hooks
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/v1";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("cew_token");
}

class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      res.status,
      body?.error?.code ?? "UNKNOWN",
      body?.error?.message ?? res.statusText
    );
  }

  return res.json() as Promise<T>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────

export const authApi = {
  me: () => request<{ user: import("./types").User }>("/auth/me"),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
};

// ─── Modules ─────────────────────────────────────────────────────────────

export const modulesApi = {
  list: (params?: { cohort?: string; difficulty?: string }) =>
    request<{ modules: import("./types").Lab[] }>(
      `/modules${params ? `?${new URLSearchParams(params as Record<string, string>)}` : ""}`
    ),
  get: (id: string) =>
    request<{ module: import("./types").Lab }>(`/modules/${id}`),
};

// ─── Sessions ─────────────────────────────────────────────────────────────

export const sessionsApi = {
  create: (labId: string, region: string, idempotencyKey: string) =>
    request<{ session: import("./types").SandboxSession }>("/sessions", {
      method: "POST",
      body: JSON.stringify({ labId, region }),
      headers: { "Idempotency-Key": idempotencyKey },
    }),
  get: (sessionId: string) =>
    request<{ session: import("./types").SandboxSession }>(`/sessions/${sessionId}`),
  update: (sessionId: string, action: "PAUSE" | "RESUME" | "EXTEND_TTL") =>
    request<{ session: import("./types").SandboxSession }>(`/sessions/${sessionId}`, {
      method: "PATCH",
      body: JSON.stringify({ action }),
    }),
  terminate: (sessionId: string, idempotencyKey: string) =>
    request<void>(`/sessions/${sessionId}`, {
      method: "DELETE",
      headers: { "Idempotency-Key": idempotencyKey },
    }),
};

// ─── Progress ─────────────────────────────────────────────────────────────

export const progressApi = {
  get: (labId: string) =>
    request<{ progress: import("./types").LabProgress }>(`/progress/${labId}`),
};

// ─── Validation ───────────────────────────────────────────────────────────

export const validationApi = {
  run: (sessionId: string, stepId: string) =>
    request<import("./types").ValidationResult>("/validate", {
      method: "POST",
      body: JSON.stringify({ sessionId, stepId }),
    }),
};

// ─── Admin ────────────────────────────────────────────────────────────────

export const adminApi = {
  sessions: (cohort?: string) =>
    request<{ sessions: import("./types").SandboxSession[] }>(
      `/admin/sessions${cohort ? `?cohort=${cohort}` : ""}`
    ),
  killAll: (reason: string, cohort: string) =>
    request<{ killedCount: number; jobId: string }>("/admin/kill-all", {
      method: "POST",
      body: JSON.stringify({ reason, cohort }),
    }),
  auditLog: (params?: { userId?: string; from?: string; to?: string }) =>
    request<{ events: object[] }>(
      `/admin/audit-log${params ? `?${new URLSearchParams(params as Record<string, string>)}` : ""}`
    ),
};

export { ApiError };

import { User } from "@/types/auth";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// Token refresh deduplication — only one refresh in flight at a time
let refreshPromise: Promise<string> | null = null;

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refresh_token");
}

export function setTokens(accessToken: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("refresh_token", refreshToken);
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
}

export function getCachedUser(): User | null {
  if (typeof window === "undefined") return null;
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
}

export function cacheUser(user: User) {
  if (typeof window === "undefined") return;
  localStorage.setItem("user", JSON.stringify(user));
}

export function redirectToLogin() {
  if (typeof window !== "undefined") {
    clearAuthSession();
    const path = window.location.pathname;
    if (path !== "/login" && path !== "/login/") {
      window.location.href = "/login/";
    }
  }
}

/**
 * Refresh the access token. Deduplicates concurrent calls —
 * all callers share the same in-flight refresh promise.
 */
async function doRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");

  let refreshResponse: Response;
  try {
    refreshResponse = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    throw new Error("Unable to connect to the server. Please check your connection and try again.");
  }

  if (!refreshResponse.ok) throw new Error("Refresh failed");

  const data = await refreshResponse.json();
  setTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const url = `${BASE_URL}${path}`;
  const headers = new Headers(options.headers || {});

  const token = getAccessToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const config = { ...options, headers };
  let response: Response;
  try {
    response = await fetch(url, config);
  } catch (err: any) {
    if (err instanceof TypeError && err.message === "Failed to fetch") {
      throw new Error("Unable to connect to the server. Please check your connection and try again.");
    }
    throw new Error("Network error. Please check your connection and try again.");
  }

  // Handle unauthorized state (token expired)
  if (response.status === 401) {
    try {
      const newToken = await refreshAccessToken();
      headers.set("Authorization", `Bearer ${newToken}`);
      try {
        response = await fetch(url, config);
      } catch {
        throw new Error("Unable to connect to the server. Please check your connection and try again.");
      }

      if (response.status !== 401) {
        return response;
      }
    } catch (err) {
      console.error("Token refresh failed:", err);
      if (err instanceof Error && err.message.includes("Unable to connect")) throw err;
    }

    redirectToLogin();
    throw new Error("Unauthorized");
  }

  return response;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await apiFetch(path, options);

  if (!response.ok) {
    let errorDetail = "API Request failed";
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errJson.message || errorDetail;
    } catch {
      // ignore JSON parsing error
    }
    throw new Error(errorDetail);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

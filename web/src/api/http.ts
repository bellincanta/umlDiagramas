import type { ApiErrorItem } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api/v1";

export const ACCESS_TOKEN_KEY = "accessToken";

let onUnauthorized: (() => void) | undefined;

/**
 * Registrado pelo AuthProvider: quando a API responde 401 (token ausente,
 * inválido ou expirado), a sessão local é encerrada e o usuário volta ao login.
 */
export function setUnauthorizedHandler(handler: (() => void) | undefined): void {
  onUnauthorized = handler;
}

export class ApiError extends Error {
  readonly status: number;
  readonly errors: ApiErrorItem[];

  constructor(status: number, errors: ApiErrorItem[]) {
    super(errors.map((error) => error.message).join("; ") || `Erro HTTP ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 401 && token) {
      onUnauthorized?.();
    }
    const body = await response.json().catch(() => ({ errors: [{ message: response.statusText }] }));
    throw new ApiError(response.status, body.errors ?? [{ message: response.statusText }]);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }
  return (await response.text()) as unknown as T;
}

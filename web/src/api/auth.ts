import { apiFetch } from "./http";
import type { LoginResponse } from "./types";

export function registerRequest(name: string, email: string, password: string): Promise<LoginResponse> {
  return apiFetch("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
}

export function loginRequest(email: string, password: string): Promise<LoginResponse> {
  return apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
}

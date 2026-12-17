import { request } from "./client";
import type { Token, User } from "./types";

export function register(email: string, password: string): Promise<User> {
  return request<User>("/api/auth/register", { method: "POST", json: { email, password } });
}

// The login endpoint is an OAuth2 password form, so it takes form fields, not JSON.
export function login(email: string, password: string): Promise<Token> {
  return request<Token>("/api/auth/login", {
    method: "POST",
    form: { username: email, password },
  });
}

export function fetchMe(signal?: AbortSignal): Promise<User> {
  return request<User>("/api/users/me", { signal });
}

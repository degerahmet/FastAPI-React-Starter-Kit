import { createContext, useContext } from "react";

import type { User } from "../api/types";

export interface AuthContextValue {
  /** True when a token is stored. The user may still be loading. */
  isAuthenticated: boolean;
  user: User | undefined;
  userQuery: { isPending: boolean; error: Error | null; refetch: () => unknown };
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import * as authApi from "../api/auth";
import { onUnauthorized } from "../api/client";
import { clearToken, getToken, saveToken } from "../api/token";
import { AuthContext, type AuthContextValue } from "../hooks/useAuth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(getToken);

  const logout = useCallback(() => {
    clearToken();
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => onUnauthorized(logout), [logout]);

  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: ({ signal }) => authApi.fetchMe(signal),
    enabled: token !== null,
    staleTime: Infinity,
  });

  const login = useCallback(async (email: string, password: string) => {
    const { access_token } = await authApi.login(email, password);
    saveToken(access_token);
    setToken(access_token);
  }, []);

  const register = useCallback(
    async (email: string, password: string) => {
      await authApi.register(email, password);
      await login(email, password);
    },
    [login],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: token !== null,
      user: userQuery.data,
      userQuery: {
        isPending: userQuery.isPending,
        error: userQuery.error,
        refetch: userQuery.refetch,
      },
      login,
      register,
      logout,
    }),
    [
      token,
      userQuery.data,
      userQuery.isPending,
      userQuery.error,
      userQuery.refetch,
      login,
      register,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

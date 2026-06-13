import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, setTokens, cacheUser, getRefreshToken, clearAuthSession, redirectToLogin } from "@/lib/api";
import { User, TokenResponse } from "@/types/auth";

// Hook to fetch the currently authenticated user details
export function useMe() {
  return useQuery<User>({
    queryKey: ["me"],
    queryFn: () => apiRequest<User>("/auth/me"),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes stale time
  });
}

// Mutation to login a student
export function useLoginStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Record<string, string>) =>
      apiRequest<TokenResponse>("/auth/student-login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      // Invalidate "me" to trigger user profile refetch
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

// Mutation to login an admin
export function useLoginAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Record<string, string>) =>
      apiRequest<TokenResponse>("/auth/admin-login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      // Invalidate "me" to trigger user profile refetch
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

// Mutation to logout (revoke refresh token on server)
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      const refreshToken = getRefreshToken();
      return apiRequest<{ message: string }>("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    },
    onSettled: () => {
      clearAuthSession();
      queryClient.clear();
      redirectToLogin();
    },
  });
}

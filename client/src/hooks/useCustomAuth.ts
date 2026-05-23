/**
 * useCustomAuth — React hook for parent custom email/password auth.
 *
 * Queries trpc.customAuth.me to get the current parent session.
 * Exposes user, loading, isAuthenticated, and logout.
 *
 * This is separate from useAuth() which handles Manus OAuth for coaches/admins.
 */

import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export function useCustomAuth() {
  const [, navigate] = useLocation();

  const meQuery = trpc.customAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 30_000,
  });

  const utils = trpc.useUtils();

  const logoutMutation = trpc.customAuth.logout.useMutation({
    onSuccess: () => {
      utils.customAuth.me.invalidate();
      navigate("/login");
    },
  });

  const logout = () => logoutMutation.mutate();

  return {
    user: meQuery.data ?? null,
    loading: meQuery.isLoading,
    isAuthenticated: !!meQuery.data,
    logout,
    refresh: () => utils.customAuth.me.invalidate(),
  };
}

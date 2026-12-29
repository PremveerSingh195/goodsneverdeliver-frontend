"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { useAppDispatch } from "@/redux/hooks";
import { baseApi } from "@/services/api/baseApi";

interface UseSignOutOptions {
  redirectTo?: string;
  onSuccess?: () => void;
}

/**
 * Shared sign-out hook that revokes the Better Auth session, clears cached RTK Query
 * user data, and refreshes Server Components.
 */
export function useSignOut() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut(options: UseSignOutOptions = {}) {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Unable to sign out. Please try again.");
        return;
      }

      dispatch(baseApi.util.resetApiState());
      options.onSuccess?.();
      toast.success("Signed out.");

      if (options.redirectTo) {
        router.push(options.redirectTo);
      } else {
        router.push(ROUTES.home);
      }
      router.refresh();
    } catch {
      toast.error("Unable to reach the authentication server.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return { signOut: handleSignOut, isSigningOut };
}

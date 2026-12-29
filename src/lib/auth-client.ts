import { createAuthClient } from "better-auth/react";
import { publicEnv } from "./env";

/**
 * Browser-safe Better Auth client targeting the Express + PostgreSQL backend auth server.
 * `credentials: "include"` ensures HttpOnly session cookies flow across frontend/backend origins.
 */
export const authClient = createAuthClient({
  baseURL: publicEnv.backendUrl,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;

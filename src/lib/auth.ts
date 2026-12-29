import { headers } from "next/headers";
import { getSessionCookie } from "better-auth/cookies";
import { getServerEnv } from "./env";
import type { UserRole } from "@/types";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: UserRole;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServerSession {
  user: AuthUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}

export interface AuthProvidersInfo {
  emailPassword: boolean;
  google: boolean;
  emailEnabled: boolean;
  betterAuthBasePath: string;
}

const DEFAULT_PROVIDERS: AuthProvidersInfo = {
  emailPassword: true,
  google: false,
  emailEnabled: true,
  betterAuthBasePath: "/api/auth",
};

/**
 * Authoritative server-side session lookup against the Express + PostgreSQL Better Auth API.
 * Fails closed (`null`) when no session cookie is present, the session is expired/revoked,
 * the account is deactivated, or the backend cannot be reached.
 */
export async function getServerSession(): Promise<ServerSession | null> {
  const requestHeaders = await headers();
  const cookieHeader = requestHeaders.get("cookie");
  const sessionCookie = getSessionCookie(requestHeaders);

  if (!cookieHeader || !sessionCookie) {
    return null;
  }

  const { backendUrl } = getServerEnv();
  const userAgent = requestHeaders.get("user-agent");

  try {
    const response = await fetch(`${backendUrl}/api/auth/get-session`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        Accept: "application/json",
        ...(userAgent ? { "user-agent": userAgent } : {}),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json().catch(() => null)) as
      | Partial<ServerSession>
      | null;

    if (!data?.user?.id || !data?.session?.id) {
      return null;
    }

    if (data.user.isActive === false) {
      return null;
    }

    return data as ServerSession;
  } catch (err) {
    console.warn("[auth] Unable to verify session with backend:", err);
    return null;
  }
}

/**
 * Queries the backend's enabled Better Auth providers so OAuth controls reflect server config.
 */
export async function getAuthProviders(): Promise<AuthProvidersInfo> {
  const { backendUrl } = getServerEnv();

  try {
    const response = await fetch(`${backendUrl}/api/v1/auth/providers`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return DEFAULT_PROVIDERS;
    }

    const payload = (await response.json().catch(() => null)) as {
      data?: Partial<AuthProvidersInfo>;
    } | null;

    return {
      emailPassword: payload?.data?.emailPassword ?? true,
      google: Boolean(payload?.data?.google),
      emailEnabled: payload?.data?.emailEnabled ?? true,
      betterAuthBasePath: payload?.data?.betterAuthBasePath ?? "/api/auth",
    };
  } catch {
    return DEFAULT_PROVIDERS;
  }
}

export async function isGoogleOAuthConfigured(): Promise<boolean> {
  const providers = await getAuthProviders();
  return providers.google;
}

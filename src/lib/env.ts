/**
 * Type-safe public environment configuration accessible on both client and server.
 */
export const publicEnv = {
  appUrl: (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    ""
  ),
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api",
  backendUrl: (
    process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5001"
  ).replace(/\/+$/, ""),
  crmUrl: (
    process.env.NEXT_PUBLIC_CRM_URL ?? "http://localhost:3001"
  ).replace(/\/+$/, ""),
} as const;

/**
 * Reads server-only environment variables safely without exposing secrets to client bundles.
 */
export function getServerEnv() {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must only be called on the server.");
  }

  return {
    backendUrl: (
      process.env.BACKEND_API_URL ?? publicEnv.backendUrl
    ).replace(/\/+$/, ""),
  };
}

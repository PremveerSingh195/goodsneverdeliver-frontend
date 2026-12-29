import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getServerEnv, publicEnv } from "./env";

/**
 * Server-side authenticated fetch helper forwarding incoming session cookies,
 * guest cart token cookies, idempotency keys, and trusted origin headers to the Express backend API.
 */
export async function fetchBackendApi(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const requestHeaders = await headers();
  const { backendUrl } = getServerEnv();
  const cookieHeader = requestHeaders.get("cookie");
  const userAgent = requestHeaders.get("user-agent");
  const originHeader = requestHeaders.get("origin") ?? publicEnv.appUrl;
  const cartTokenHeader = requestHeaders.get("x-cart-token");
  const idempotencyKey = requestHeaders.get("idempotency-key");

  const outgoingHeaders = new Headers(init.headers);
  outgoingHeaders.set("Accept", "application/json");
  outgoingHeaders.set("Origin", originHeader);

  if (cookieHeader) {
    outgoingHeaders.set("cookie", cookieHeader);
  }
  if (userAgent) {
    outgoingHeaders.set("user-agent", userAgent);
  }
  if (cartTokenHeader && !outgoingHeaders.has("x-cart-token")) {
    outgoingHeaders.set("x-cart-token", cartTokenHeader);
  }
  if (idempotencyKey && !outgoingHeaders.has("idempotency-key")) {
    outgoingHeaders.set("idempotency-key", idempotencyKey);
  }
  if (init.body && !outgoingHeaders.has("Content-Type")) {
    outgoingHeaders.set("Content-Type", "application/json");
  }

  return fetch(`${backendUrl}${path}`, {
    ...init,
    headers: outgoingHeaders,
    cache: "no-store",
  });
}

/**
 * Copies `Set-Cookie` headers from a backend Response onto a Next.js response
 * (required for HttpOnly guest `cart_token` cookie propagation).
 */
export function forwardSetCookies(
  source: Response,
  target: NextResponse
): NextResponse {
  const setCookies = source.headers.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    target.headers.append("set-cookie", cookie);
  }
  return target;
}

/**
 * Extracts a clean error message from a backend API error envelope.
 */
export function extractBackendErrorMessage(
  payload: unknown,
  fallback: string
): string {
  if (payload && typeof payload === "object") {
    const record = payload as {
      message?: string;
      error?: string;
      errors?: Array<{ message?: string }>;
    };
    if (record.errors?.[0]?.message) {
      return record.errors[0].message;
    }
    if (record.message) return record.message;
    if (record.error) return record.error;
  }
  return fallback;
}

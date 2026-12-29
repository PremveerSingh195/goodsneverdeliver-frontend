import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { ROUTES } from "@/constants";

/**
 * Optimistic session cookie check for protected storefront areas (`/account`, `/checkout`).
 * Authoritative session validation runs inside destination Server Components and API handlers.
 * Guest-only auth routes (`/login`, `/register`) redirect authoritatively on the server to
 * avoid infinite redirect loops when a browser holds an expired/revoked cookie.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const targetPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  if (!sessionCookie) {
    const loginUrl = new URL(ROUTES.login, request.url);
    loginUrl.searchParams.set("callbackUrl", targetPath);
    return NextResponse.redirect(loginUrl);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-gnd-pathname", targetPath);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/account/:path*", "/checkout/:path*"],
};

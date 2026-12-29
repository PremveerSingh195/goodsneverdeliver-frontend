import { GUEST_ONLY_ROUTES, ROUTES } from "@/constants";

/**
 * Validates post-authentication redirect paths to prevent open-redirect vulnerabilities
 * and redirect loops back into guest-only auth screens.
 */
export function getSafeCallbackUrl(
  rawCallbackUrl: string | null | undefined,
  fallback: string = ROUTES.account
): string {
  if (!rawCallbackUrl) return fallback;
  if (!rawCallbackUrl.startsWith("/") || rawCallbackUrl.startsWith("//")) {
    return fallback;
  }
  if (rawCallbackUrl.startsWith("/\\")) {
    return fallback;
  }

  try {
    const parsed = new URL(rawCallbackUrl, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }

    const isGuestRoute = GUEST_ONLY_ROUTES.some(
      (route) =>
        parsed.pathname === route || parsed.pathname.startsWith(`${route}/`)
    );
    if (isGuestRoute) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Builds an absolute URL on the current frontend origin for cross-origin Better Auth callbacks.
 */
export function buildAbsoluteAppUrl(path: string): string {
  if (typeof window === "undefined") {
    return path;
  }
  return new URL(path, window.location.origin).toString();
}

/**
 * Appends a safe `callbackUrl` query parameter to an auth route when non-default.
 */
export function withCallbackUrl(
  route: string,
  callbackUrl: string | null | undefined
): string {
  const safe = getSafeCallbackUrl(callbackUrl, "");
  if (!safe) {
    return route;
  }
  const params = new URLSearchParams({ callbackUrl: safe });
  return `${route}?${params.toString()}`;
}

/**
 * Detects Better Auth's email-verification enforcement error from `signIn.email`.
 */
export function isEmailNotVerifiedError(
  error: { code?: string; status?: number; message?: string } | null | undefined
): boolean {
  if (!error) return false;
  if (error.code === "EMAIL_NOT_VERIFIED") return true;
  if (error.status === 403 && /verif/i.test(error.message ?? "")) return true;
  return false;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Invalid email or password. Please try again.",
  EMAIL_NOT_VERIFIED:
    "Please verify your email address before signing in. Check your inbox or request a new link below.",
  USER_ALREADY_EXISTS:
    "An account with this email address already exists. Try signing in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email address already exists. Try signing in instead.",
  INVALID_TOKEN:
    "This verification or reset link is invalid. Please request a new link.",
  TOKEN_EXPIRED:
    "This link has expired. Please request a new one to continue.",
  SESSION_NOT_FRESH:
    "For your security, please sign out and sign in again before changing linked accounts.",
  FAILED_TO_UNLINK_LAST_ACCOUNT:
    "You cannot unlink your only sign-in method.",
  ACCOUNT_NOT_FOUND: "That linked account could not be found.",
  access_denied: "Google sign-in was cancelled. You can try again anytime.",
  account_not_linked:
    "An account with this email already exists. Please sign in with your password first and link Google from your account settings.",
  "email_doesn't_match":
    "The Google account email does not match your current account email.",
  unable_to_create_user:
    "We could not create your account with Google. Please try again.",
  invalid_callback_request:
    "The sign-in callback could not be verified. Please try again.",
  state_mismatch:
    "Your sign-in session expired or did not match. Please try again.",
  oauth_provider_not_found:
    "Google authentication is not currently configured on the server.",
  EMAIL_MISMATCH:
    "The Google account email must match your account email to link them.",
};

/**
 * Maps Better Auth error codes/messages into clear, user-facing copy.
 */
export function getAuthErrorMessage(
  error:
    | { code?: string; message?: string }
    | string
    | null
    | undefined,
  fallback = "Something went wrong. Please try again."
): string {
  if (!error) return fallback;

  if (typeof error === "string") {
    return AUTH_ERROR_MESSAGES[error] ?? error;
  }

  if (error.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code];
  }

  if (error.message && AUTH_ERROR_MESSAGES[error.message]) {
    return AUTH_ERROR_MESSAGES[error.message];
  }

  return error.message || fallback;
}

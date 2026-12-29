"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Link2, Loader2, Shield, Unlink } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { buildAbsoluteAppUrl, getAuthErrorMessage } from "@/lib/auth-utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface LinkedAccount {
  id: string;
  providerId: string;
  accountId: string;
}

interface ConnectedAccountsCardProps {
  googleEnabled: boolean;
  onCredentialStatusChange?: (hasCredential: boolean) => void;
}

/**
 * Displays Better Auth linked sign-in methods and supports linking/unlinking Google OAuth.
 */
export function ConnectedAccountsCard({
  googleEnabled,
  onCredentialStatusChange,
}: ConnectedAccountsCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<
    "link-google" | "unlink-google" | null
  >(null);

  useEffect(() => {
    const linked = searchParams.get("linked");
    const linkError = searchParams.get("linkError") ?? searchParams.get("error");
    if (linked === "google") {
      toast.success("Google account linked successfully.");
      router.replace(ROUTES.account);
    } else if (linkError) {
      toast.error(
        getAuthErrorMessage(
          linkError,
          "Unable to link Google account. Please try again."
        )
      );
      router.replace(ROUTES.account);
    }
  }, [searchParams, router]);

  useEffect(() => {
    let active = true;

    async function loadAccounts() {
      try {
        const { data, error } = await authClient.listAccounts();
        if (!active) return;
        if (error || !Array.isArray(data)) {
          onCredentialStatusChange?.(true);
          setLoading(false);
          return;
        }
        const normalized = data as LinkedAccount[];
        setAccounts(normalized);
        onCredentialStatusChange?.(
          normalized.some((acc) => acc.providerId === "credential")
        );
      } catch {
        if (!active) return;
        onCredentialStatusChange?.(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAccounts();
    return () => {
      active = false;
    };
  }, [onCredentialStatusChange]);

  const hasCredential = accounts.some((acc) => acc.providerId === "credential");
  const googleAccount = accounts.find((acc) => acc.providerId === "google");
  const canUnlinkGoogle = Boolean(googleAccount) && accounts.length > 1;

  async function handleLinkGoogle() {
    if (!googleEnabled) {
      toast.info(
        "Google OAuth requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in e-commerce-backend/.env."
      );
      return;
    }

    setPendingAction("link-google");
    try {
      const { error } = await authClient.linkSocial({
        provider: "google",
        callbackURL: buildAbsoluteAppUrl(`${ROUTES.account}?linked=google`),
        errorCallbackURL: buildAbsoluteAppUrl(`${ROUTES.account}?linkError=1`),
      });

      if (error) {
        toast.error(
          getAuthErrorMessage(error, "Unable to initiate Google account linking.")
        );
        setPendingAction(null);
      }
    } catch {
      toast.error("Unable to reach Google authentication.");
      setPendingAction(null);
    }
  }

  async function handleUnlinkGoogle() {
    if (!googleAccount || !canUnlinkGoogle) return;
    setPendingAction("unlink-google");

    try {
      const { error } = await authClient.unlinkAccount({
        accountId: googleAccount.id,
      });

      if (error) {
        toast.error(
          getAuthErrorMessage(error, "Unable to unlink Google account.")
        );
        return;
      }

      setAccounts((prev) =>
        prev.filter((account) => account.id !== googleAccount.id)
      );
      toast.success("Google account unlinked.");
    } catch {
      toast.error("Unable to unlink Google account right now.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Shield className="size-4 text-muted-foreground" aria-hidden="true" />
          Connected Sign-In Methods
        </CardTitle>
        <CardDescription>
          Manage how you sign in and link your Google account with email login.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Email &amp; Password</p>
                <p className="text-xs text-muted-foreground">
                  Credential login secured with Scrypt password hashing.
                </p>
              </div>
              <Badge variant={hasCredential ? "secondary" : "outline"}>
                {hasCredential ? "Connected" : "Not set"}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">Google</p>
                  <Badge variant={googleAccount ? "secondary" : "outline"}>
                    {googleAccount ? "Connected" : "Not linked"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {googleAccount
                    ? canUnlinkGoogle
                      ? "Sign in with Google using the same email address."
                      : "Google is currently your only sign-in method."
                    : googleEnabled
                      ? "Link Google for faster one-click sign-in."
                      : "Disabled until Google OAuth credentials are configured on the backend."}
                </p>
              </div>

              {googleAccount ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!canUnlinkGoogle || pendingAction !== null}
                  onClick={() => void handleUnlinkGoogle()}
                >
                  {pendingAction === "unlink-google" ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Unlink className="size-3.5" aria-hidden="true" />
                  )}
                  Unlink
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!googleEnabled || pendingAction !== null}
                  onClick={() => void handleLinkGoogle()}
                >
                  {pendingAction === "link-google" ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Link2 className="size-3.5" aria-hidden="true" />
                  )}
                  Link Google
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

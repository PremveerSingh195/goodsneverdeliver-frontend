"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ExternalLink,
  Heart,
  Loader2,
  LogOut,
  MailCheck,
  MapPin,
  Package,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { useMounted } from "@/hooks/use-mounted";
import { useSignOut } from "@/hooks/use-sign-out";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-utils";
import { publicEnv } from "@/lib/env";
import { getInitials } from "@/lib/format";
import {
  changePasswordSchema,
  profileUpdateSchema,
  type ChangePasswordValues,
  type ProfileUpdateValues,
} from "@/schemas/auth.schema";
import { useGetOrdersQuery } from "@/services/api/ordersApi";
import {
  useGetAddressesQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/services/api/userApi";
import { useGetWishlistQuery } from "@/services/api/wishlistApi";
import type { UserRole } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { FormField } from "@/components/forms/form-field";
import { PasswordInput } from "@/components/forms/password-input";
import { ConnectedAccountsCard } from "./connected-accounts-card";

interface AccountOverviewClientProps {
  initialUser: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image?: string | null;
    role: UserRole;
  };
  googleEnabled: boolean;
}

export function AccountOverviewClient({
  initialUser,
  googleEnabled,
}: AccountOverviewClientProps) {
  const router = useRouter();
  const mounted = useMounted();
  const { signOut, isSigningOut } = useSignOut();
  const { refetch: refetchSession } = authClient.useSession();
  const [hasCredentialAccount, setHasCredentialAccount] = useState(true);

  const { data: profile, isLoading: loadingProfile } = useGetProfileQuery();
  const { data: orders = [] } = useGetOrdersQuery();
  const { data: addresses = [] } = useGetAddressesQuery();
  const { data: wishlistItems = [] } = useGetWishlistQuery();
  const wishlistCount = wishlistItems.length;
  const [updateProfile, { isLoading: savingProfile }] =
    useUpdateProfileMutation();

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfileForm,
    formState: { errors: profileErrors },
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: initialUser.name,
      phone: "",
    },
  });

  useEffect(() => {
    if (profile) {
      resetProfileForm({
        name: profile.name,
        phone: profile.phone ?? "",
      });
    }
  }, [profile, resetProfileForm]);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: changingPassword },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onProfileSubmit(values: ProfileUpdateValues) {
    try {
      await updateProfile({
        name: values.name,
        phone: values.phone || "",
      }).unwrap();
      await refetchSession();
      toast.success("Profile updated.");
      router.refresh();
    } catch (err) {
      const errorObj = err as { status?: number; data?: { error?: string } };
      if (errorObj?.status === 401) {
        router.push(`${ROUTES.login}?reason=expired&callbackUrl=/account`);
        return;
      }
      toast.error(errorObj?.data?.error ?? "Unable to save profile updates.");
    }
  }

  async function onPasswordSubmit(values: ChangePasswordValues) {
    try {
      const { error } = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        toast.error(
          getAuthErrorMessage(error, "Unable to update password.")
        );
        return;
      }

      toast.success(
        "Password changed successfully. Other active sessions were signed out."
      );
      resetPasswordForm();
    } catch {
      toast.error(
        "Failed to update password. Please verify your current password."
      );
    }
  }

  const displayName = profile?.name ?? initialUser.name;
  const displayEmail = profile?.email ?? initialUser.email;
  const displayImage = profile?.image ?? initialUser.image ?? null;
  const isVerified = profile?.emailVerified ?? initialUser.emailVerified;
  const displayRole = profile?.role ?? initialUser.role;

  return (
    <div className="space-y-8">
      {/* Header Summary Card */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {displayImage ? (
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full border bg-muted">
                <Image
                  src={displayImage}
                  alt={displayName}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-foreground text-base font-semibold text-background">
                {getInitials(displayName)}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight">
                  {displayName}
                </h1>
                {isVerified ? (
                  <Badge variant="secondary" className="gap-1 text-[11px]">
                    <MailCheck className="size-3" aria-hidden="true" />
                    Verified
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[11px]">
                    Unverified
                  </Badge>
                )}
                {displayRole !== "CUSTOMER" ? (
                  <Badge className="text-[11px]">{displayRole}</Badge>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{displayEmail}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" asChild>
              <a
                href={
                  displayRole === "ADMIN"
                    ? `${publicEnv.crmUrl}/admin/dashboard`
                    : displayRole === "SELLER"
                      ? `${publicEnv.crmUrl}/seller/dashboard`
                      : `${publicEnv.crmUrl}/become-a-seller`
                }
                target="_blank"
                rel="noreferrer"
              >
                <Store className="size-4" aria-hidden="true" />
                {displayRole === "ADMIN"
                  ? "Admin CRM"
                  : displayRole === "SELLER"
                    ? "Seller CRM"
                    : "Become a Seller"}
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isSigningOut}
              onClick={() => void signOut()}
            >
              {isSigningOut ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-4" aria-hidden="true" />
              )}
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href={ROUTES.accountOrders}
          className="flex items-center justify-between rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Orders
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {orders.length}
            </p>
          </div>
          <Package className="size-5 text-muted-foreground" aria-hidden="true" />
        </Link>

        <Link
          href={ROUTES.accountAddresses}
          className="flex items-center justify-between rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Saved Addresses
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {addresses.length}
            </p>
          </div>
          <MapPin className="size-5 text-muted-foreground" aria-hidden="true" />
        </Link>

        <Link
          href={ROUTES.accountWishlist}
          className="flex items-center justify-between rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Wishlist
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {mounted ? wishlistCount : 0}
            </p>
          </div>
          <Heart className="size-5 text-muted-foreground" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="size-4 text-muted-foreground" aria-hidden="true" />
              Profile Information
            </CardTitle>
            <CardDescription>
              Keep your display name and delivery phone number current.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingProfile ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <form
                onSubmit={handleProfileSubmit(onProfileSubmit)}
                noValidate
                className="space-y-4"
              >
                <FormField
                  id="profile-name"
                  label="Full name"
                  error={profileErrors.name?.message}
                >
                  <Input
                    id="profile-name"
                    aria-invalid={Boolean(profileErrors.name)}
                    {...registerProfile("name")}
                  />
                </FormField>

                <FormField id="profile-email" label="Email address">
                  <Input
                    id="profile-email"
                    value={displayEmail}
                    disabled
                    readOnly
                  />
                </FormField>

                <FormField
                  id="profile-phone"
                  label="Phone number (optional)"
                  error={profileErrors.phone?.message}
                >
                  <Input
                    id="profile-phone"
                    type="tel"
                    placeholder="+1 555 234 5678"
                    aria-invalid={Boolean(profileErrors.phone)}
                    {...registerProfile("phone")}
                  />
                </FormField>

                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : (
                    "Save Profile"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              Change Password
            </CardTitle>
            <CardDescription>
              Update your credential password via Better Auth.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!hasCredentialAccount ? (
              <div className="space-y-3 rounded-lg border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
                <p className="font-medium text-foreground">
                  Managed by Google sign-in
                </p>
                <p>
                  This account does not have a local password yet. Use Google to
                  sign in, or use{" "}
                  <Link
                    href={ROUTES.forgotPassword}
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    password reset
                  </Link>{" "}
                  to set a password for email login.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handlePasswordSubmit(onPasswordSubmit)}
                noValidate
                className="space-y-4"
              >
                <FormField
                  id="change-current-password"
                  label="Current password"
                  error={passwordErrors.currentPassword?.message}
                >
                  <PasswordInput
                    id="change-current-password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(passwordErrors.currentPassword)}
                    {...registerPassword("currentPassword")}
                  />
                </FormField>

                <FormField
                  id="change-new-password"
                  label="New password"
                  hint="Minimum 8 characters with letters and numbers."
                  error={passwordErrors.newPassword?.message}
                >
                  <PasswordInput
                    id="change-new-password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(passwordErrors.newPassword)}
                    {...registerPassword("newPassword")}
                  />
                </FormField>

                <FormField
                  id="change-confirm-password"
                  label="Confirm new password"
                  error={passwordErrors.confirmPassword?.message}
                >
                  <PasswordInput
                    id="change-confirm-password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(passwordErrors.confirmPassword)}
                    {...registerPassword("confirmPassword")}
                  />
                </FormField>

                <Button
                  type="submit"
                  variant="outline"
                  disabled={changingPassword}
                >
                  {changingPassword ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Connected Sign-In Providers & Google Account Linking */}
      <ConnectedAccountsCard
        googleEnabled={googleEnabled}
        onCredentialStatusChange={setHasCredentialAccount}
      />
    </div>
  );
}

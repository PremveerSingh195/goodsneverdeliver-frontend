"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import {
  buildAbsoluteAppUrl,
  getAuthErrorMessage,
  getSafeCallbackUrl,
  isEmailNotVerifiedError,
  withCallbackUrl,
} from "@/lib/auth-utils";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { FormField } from "./form-field";
import { GoogleAuthButton } from "./google-auth-button";
import { PasswordInput } from "./password-input";

interface LoginFormProps {
  googleEnabled: boolean;
}

export function LoginForm({ googleEnabled }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const expiredReason = searchParams.get("reason") === "expired";
  const passwordResetSuccess = searchParams.get("reset") === "1";
  const verifiedSuccess = searchParams.get("verified") === "1";
  const queryError = searchParams.get("error");

  const [serverError, setServerError] = useState<string | null>(
    queryError ? getAuthErrorMessage(queryError, "Authentication failed.") : null
  );
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    setUnverifiedEmail(null);

    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (error) {
        if (isEmailNotVerifiedError(error)) {
          setUnverifiedEmail(values.email);
          setServerError(getAuthErrorMessage("EMAIL_NOT_VERIFIED"));
          return;
        }
        setServerError(
          getAuthErrorMessage(error, "Invalid email or password.")
        );
        return;
      }

      toast.success("Welcome back.");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setServerError("Unable to sign in right now. Please try again.");
    }
  }

  async function handleResendVerification() {
    if (!unverifiedEmail || resending) return;
    setResending(true);

    try {
      const { error } = await authClient.sendVerificationEmail({
        email: unverifiedEmail,
        callbackURL: buildAbsoluteAppUrl(`${ROUTES.verifyEmail}?verified=1`),
      });

      if (error) {
        toast.error(
          getAuthErrorMessage(error, "Unable to resend verification email.")
        );
        return;
      }

      toast.success(
        "Verification link sent. Check your inbox (or backend terminal in dev)."
      );
    } catch {
      toast.error("Unable to reach the authentication service.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="space-y-6">
      {expiredReason ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-warm/40 bg-warm/10 p-3 text-xs text-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-warm" />
          <span>Your session expired. Please sign in again to continue.</span>
        </div>
      ) : null}

      {passwordResetSuccess ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-foreground"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
          <span>
            Password updated. Existing sessions were signed out for your
            security — please sign in with your new password.
          </span>
        </div>
      ) : null}

      {verifiedSuccess ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-foreground"
        >
          <MailCheck className="mt-0.5 size-4 shrink-0 text-success" />
          <span>Email verified! You can now sign in to your account.</span>
        </div>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className="space-y-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{serverError}</span>
          </div>

          {unverifiedEmail ? (
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={resending}
                onClick={() => void handleResendVerification()}
              >
                {resending ? (
                  <>
                    <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  "Resend verification email"
                )}
              </Button>
              <Link
                href={`${ROUTES.verifyEmail}?email=${encodeURIComponent(unverifiedEmail)}`}
                className="font-medium underline underline-offset-4"
              >
                Open verification page
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}

      <GoogleAuthButton
        mode="login"
        googleEnabled={googleEnabled}
        callbackUrl={callbackUrl}
      />

      <div className="relative flex items-center py-1">
        <Separator className="flex-1" />
        <span className="px-3 text-[11px] uppercase tracking-wider text-muted-foreground">
          or continue with email
        </span>
        <Separator className="flex-1" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="login-email"
          label="Email address"
          error={errors.email?.message}
        >
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <Link
              href={ROUTES.forgotPassword}
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5">
          <Controller
            control={control}
            name="rememberMe"
            render={({ field }) => (
              <Checkbox
                id="login-remember"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
            )}
          />
          <Label
            htmlFor="login-remember"
            className="cursor-pointer text-sm font-normal text-muted-foreground"
          >
            Keep me signed in
          </Label>
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New to GoodsNeverDeliver?{" "}
        <Link
          href={withCallbackUrl(ROUTES.register, searchParams.get("callbackUrl"))}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-utils";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/schemas/auth.schema";
import { Button } from "@/components/ui/button";
import { FormField } from "./form-field";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const tokenError = searchParams.get("error");

  const [serverError, setServerError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (!token || tokenError) {
    return (
      <div className="space-y-5">
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            {tokenError
              ? getAuthErrorMessage(
                  tokenError,
                  "This password reset link is invalid or expired."
                )
              : "This password reset link is missing or expired. Please request a new reset link."}
          </span>
        </div>
        <Button asChild className="w-full">
          <Link href={ROUTES.forgotPassword}>Request New Reset Link</Link>
        </Button>
      </div>
    );
  }

  async function onSubmit(values: ResetPasswordValues) {
    if (!token) return;
    setServerError(null);
    try {
      const { error } = await authClient.resetPassword({
        newPassword: values.newPassword,
        token,
      });

      if (error) {
        setServerError(
          getAuthErrorMessage(
            error,
            "Unable to reset password. Link may have expired."
          )
        );
        return;
      }

      setCompleted(true);
      toast.success("Password updated. Please sign in with your new password.");
      router.push(`${ROUTES.login}?reset=1`);
      router.refresh();
    } catch {
      setServerError("Unable to update password right now.");
    }
  }

  if (completed) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3.5 text-sm text-foreground">
          <CheckCircle2 className="size-4 text-success" />
          <span>Your password has been updated.</span>
        </div>
        <Button asChild className="w-full">
          <Link href={`${ROUTES.login}?reset=1`}>Proceed to Sign In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="reset-new-password"
          label="New password"
          hint="Minimum 8 characters with letters and numbers."
          error={errors.newPassword?.message}
        >
          <PasswordInput
            id="reset-new-password"
            autoComplete="new-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.newPassword)}
            {...register("newPassword")}
          />
        </FormField>

        <FormField
          id="reset-confirm-password"
          label="Confirm new password"
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="reset-confirm-password"
            autoComplete="new-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Resetting password...
            </>
          ) : (
            "Reset Password"
          )}
        </Button>
      </form>
    </div>
  );
}

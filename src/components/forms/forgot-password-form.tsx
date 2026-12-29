"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { buildAbsoluteAppUrl, getAuthErrorMessage } from "@/lib/auth-utils";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/schemas/auth.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "./form-field";

interface ForgotPasswordFormProps {
  emailEnabled?: boolean;
}

export function ForgotPasswordForm({
  emailEnabled = true,
}: ForgotPasswordFormProps) {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    setServerError(null);
    try {
      const redirectTo = buildAbsoluteAppUrl(ROUTES.resetPassword);

      const { error } = await authClient.requestPasswordReset({
        email: values.email,
        redirectTo,
      });

      if (error) {
        setServerError(
          getAuthErrorMessage(
            error,
            "Unable to request a password reset right now."
          )
        );
        return;
      }

      setSubmittedEmail(values.email);
    } catch {
      setServerError("Unable to reach the authentication service.");
    }
  }

  if (submittedEmail) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Check your inbox</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              If an account matches{" "}
              <strong className="text-foreground">{submittedEmail}</strong>, a
              password reset link has been generated. Follow the link to set a
              new password.
            </p>
          </div>
        </div>

        {!emailEnabled ? (
          <div className="space-y-2 rounded-lg border bg-muted/30 p-3.5 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Local development note</p>
            <p>
              When <code className="font-mono">RESEND_API_KEY</code> is not set,
              the backend logs the generated reset URL to the server terminal.
            </p>
          </div>
        ) : null}

        <Button variant="outline" asChild className="w-full">
          <Link href={ROUTES.login}>Return to Sign In</Link>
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
          id="forgot-email"
          label="Email address"
          hint="Enter the email associated with your account to receive reset instructions."
          error={errors.email?.message}
        >
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending instructions...
            </>
          ) : (
            "Send Reset Instructions"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link
          href={ROUTES.login}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailCheck,
  MailWarning,
} from "lucide-react";
import { toast } from "sonner";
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

type VerificationStatus = "idle" | "verifying" | "verified" | "error";

interface VerifyEmailClientProps {
  emailEnabled?: boolean;
}

export function VerifyEmailClient({
  emailEnabled = true,
}: VerifyEmailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const errorParam = searchParams.get("error");
  const verifiedParam = searchParams.get("verified") === "1";
  const initialEmail = searchParams.get("email") ?? "";

  const verifiedOnceRef = useRef(false);

  const [status, setStatus] = useState<VerificationStatus>(() => {
    if (errorParam) return "error";
    if (token) return "verifying";
    if (verifiedParam) return "verified";
    return "idle";
  });
  const [statusError, setStatusError] = useState<string | null>(() =>
    errorParam
      ? getAuthErrorMessage(
          errorParam,
          "This verification link is invalid or expired."
        )
      : null
  );
  const [resentTo, setResentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: initialEmail },
  });

  useEffect(() => {
    if (!token || errorParam || verifiedOnceRef.current) {
      return;
    }

    verifiedOnceRef.current = true;
    let active = true;

    async function verifyToken() {
      try {
        const { error } = await authClient.verifyEmail({
          query: { token: token! },
        });
        if (!active) return;

        if (error) {
          setStatus("error");
          setStatusError(
            getAuthErrorMessage(
              error,
              "This verification link is invalid or expired."
            )
          );
          return;
        }

        setStatus("verified");
        toast.success("Email verified successfully.");
        router.refresh();
      } catch {
        if (!active) return;
        setStatus("error");
        setStatusError("Unable to verify your email right now.");
      }
    }

    void verifyToken();
    return () => {
      active = false;
    };
  }, [token, errorParam, router]);

  async function onResend(values: ForgotPasswordValues) {
    setStatusError(null);
    setResentTo(null);

    try {
      const { error } = await authClient.sendVerificationEmail({
        email: values.email,
        callbackURL: buildAbsoluteAppUrl(`${ROUTES.verifyEmail}?verified=1`),
      });

      if (error) {
        setStatusError(
          getAuthErrorMessage(error, "Unable to send verification email.")
        );
        return;
      }

      setResentTo(values.email);
      toast.success("Verification email sent.");
    } catch {
      setStatusError("Unable to reach the authentication service.");
    }
  }

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
        <Loader2
          className="size-6 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-sm font-medium">Verifying your email address...</p>
        <p className="text-xs text-muted-foreground">
          Please wait while we confirm your link.
        </p>
      </div>
    );
  }

  if (status === "verified") {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-success" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Email verified</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your email address has been confirmed. You can now access your
              account, manage saved addresses, and complete checkout.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button asChild className="w-full">
            <Link href={ROUTES.account}>Go to Account</Link>
          </Button>
          <Button variant="outline" asChild className="w-full">
            <Link href={`${ROUTES.login}?verified=1`}>Sign In</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {initialEmail && status === "idle" && !resentTo ? (
        <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Check your inbox</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              We sent a verification link to{" "}
              <strong className="text-foreground">{initialEmail}</strong>. Click
              the link in that email before signing in.
            </p>
          </div>
        </div>
      ) : null}

      {resentTo ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-foreground"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
          <span>
            If an unverified account matches{" "}
            <strong className="text-foreground">{resentTo}</strong>, a fresh
            verification link has been sent.
          </span>
        </div>
      ) : null}

      {status === "error" || statusError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive"
        >
          {status === "error" ? (
            <MailWarning className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span>
            {statusError ?? "This verification link is invalid or expired."}
          </span>
        </div>
      ) : null}

      {!emailEnabled ? (
        <div className="space-y-2 rounded-lg border bg-muted/30 p-3.5 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Local development note</p>
          <p>
            When <code className="font-mono">RESEND_API_KEY</code> is not set,
            the backend logs the verification URL to the server terminal.
          </p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onResend)} noValidate className="space-y-4">
        <FormField
          id="verify-email"
          label="Email address"
          hint="Need a fresh link? Enter your email to resend verification instructions."
          error={errors.email?.message}
        >
          <Input
            id="verify-email"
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
              Sending link...
            </>
          ) : (
            "Resend Verification Email"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already verified?{" "}
        <Link
          href={ROUTES.login}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

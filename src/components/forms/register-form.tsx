"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import {
  buildAbsoluteAppUrl,
  getAuthErrorMessage,
  getSafeCallbackUrl,
  withCallbackUrl,
} from "@/lib/auth-utils";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/schemas/auth.schema";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { FormField } from "./form-field";
import { GoogleAuthButton } from "./google-auth-button";
import { PasswordInput } from "./password-input";

interface RegisterFormProps {
  googleEnabled: boolean;
}

export function RegisterForm({ googleEnabled }: RegisterFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      const verifyRedirect = buildAbsoluteAppUrl(
        `${ROUTES.verifyEmail}?verified=1`
      );
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        callbackURL: verifyRedirect,
      });

      if (error) {
        setServerError(
          getAuthErrorMessage(
            error,
            "Unable to register with these credentials."
          )
        );
        return;
      }

      toast.success("Account created! Please verify your email to continue.");
      const params = new URLSearchParams({ email: values.email });
      router.push(`${ROUTES.verifyEmail}?${params.toString()}`);
      router.refresh();
    } catch {
      setServerError("Unable to create your account right now.");
    }
  }

  return (
    <div className="space-y-6">
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <GoogleAuthButton
        mode="register"
        googleEnabled={googleEnabled}
        callbackUrl={callbackUrl}
      />

      <div className="relative flex items-center py-1">
        <Separator className="flex-1" />
        <span className="px-3 text-[11px] uppercase tracking-wider text-muted-foreground">
          or register with email
        </span>
        <Separator className="flex-1" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          id="register-name"
          label="Full name"
          error={errors.name?.message}
        >
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </FormField>

        <FormField
          id="register-email"
          label="Email address"
          error={errors.email?.message}
        >
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <FormField
          id="register-password"
          label="Password"
          hint="Minimum 8 characters, including at least one letter and one number."
          error={errors.password?.message}
        >
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </FormField>

        <FormField
          id="register-confirm-password"
          label="Confirm password"
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="register-confirm-password"
            autoComplete="new-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
        </FormField>

        <div className="space-y-1.5">
          <div className="flex items-start gap-2.5">
            <Controller
              control={control}
              name="acceptTerms"
              render={({ field }) => (
                <Checkbox
                  id="register-terms"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                  aria-invalid={Boolean(errors.acceptTerms)}
                  className="mt-0.5"
                />
              )}
            />
            <Label
              htmlFor="register-terms"
              className="cursor-pointer text-xs leading-relaxed font-normal text-muted-foreground"
            >
              I agree to GoodsNeverDeliver&apos;s Terms of Service and Privacy
              Policy.
            </Label>
          </div>
          {errors.acceptTerms ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.acceptTerms.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={withCallbackUrl(ROUTES.login, searchParams.get("callbackUrl"))}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

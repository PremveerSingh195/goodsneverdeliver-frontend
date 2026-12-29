import { Suspense } from "react";
import type { Metadata } from "next";
import { getAuthProviders } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password",
  description:
    "Request password reset instructions for your GoodsNeverDeliver account.",
};

async function ForgotPasswordContent() {
  const providers = await getAuthProviders();
  return <ForgotPasswordForm emailEnabled={providers.emailEnabled} />;
}

export default function ForgotPasswordPage() {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Reset your password
        </CardTitle>
        <CardDescription>
          We&apos;ll send instructions to create a new password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-48 w-full rounded-lg" />}>
          <ForgotPasswordContent />
        </Suspense>
      </CardContent>
    </Card>
  );
}

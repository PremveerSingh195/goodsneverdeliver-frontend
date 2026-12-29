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
import { VerifyEmailClient } from "@/components/forms/verify-email-client";

export const metadata: Metadata = {
  title: "Verify Email",
  description:
    "Confirm your email address to activate your GoodsNeverDeliver account.",
};

async function VerifyEmailContent() {
  const providers = await getAuthProviders();
  return <VerifyEmailClient emailEnabled={providers.emailEnabled} />;
}

export default function VerifyEmailPage() {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Verify your email
        </CardTitle>
        <CardDescription>
          Confirm your email address to protect your account and sign in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-lg" />}>
          <VerifyEmailContent />
        </Suspense>
      </CardContent>
    </Card>
  );
}

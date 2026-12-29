import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants";
import { getAuthProviders, getServerSession } from "@/lib/auth";
import { getSafeCallbackUrl } from "@/lib/auth-utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create a GoodsNeverDeliver account for faster checkout and order tracking.",
};

interface RegisterPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

async function RegisterContent({ searchParams }: RegisterPageProps) {
  const [session, params, providers] = await Promise.all([
    getServerSession(),
    searchParams,
    getAuthProviders(),
  ]);

  if (session?.user) {
    redirect(getSafeCallbackUrl(params.callbackUrl, ROUTES.account));
  }

  return <RegisterForm googleEnabled={providers.google} />;
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Create your account
        </CardTitle>
        <CardDescription>
          Save delivery addresses, track orders, and sync your preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-80 w-full rounded-lg" />}>
          <RegisterContent searchParams={searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

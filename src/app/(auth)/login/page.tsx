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
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to manage your GoodsNeverDeliver orders, wishlist, and addresses.",
};

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const [session, params, providers] = await Promise.all([
    getServerSession(),
    searchParams,
    getAuthProviders(),
  ]);

  if (session?.user) {
    redirect(getSafeCallbackUrl(params.callbackUrl, ROUTES.account));
  }

  return <LoginForm googleEnabled={providers.google} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to access your orders, saved addresses, and checkout.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-72 w-full rounded-lg" />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { getAuthProviders, getServerSession } from "@/lib/auth";
import { AccountOverviewClient } from "@/components/account/account-overview-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Customer Account",
  description:
    "Manage your GoodsNeverDeliver profile, orders, saved addresses, connected accounts, and password.",
};

async function AccountOverviewLoader() {
  const [session, providers] = await Promise.all([
    getServerSession(),
    getAuthProviders(),
  ]);
  if (!session?.user) return null;

  return (
    <AccountOverviewClient
      initialUser={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        emailVerified: session.user.emailVerified,
        image: session.user.image ?? null,
        role: session.user.role,
      }}
      googleEnabled={providers.google}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AccountOverviewLoader />
    </Suspense>
  );
}

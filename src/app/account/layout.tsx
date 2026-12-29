import { Suspense, type ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants";
import { getServerSession } from "@/lib/auth";
import { getSafeCallbackUrl } from "@/lib/auth-utils";
import { StoreShell } from "@/components/layout/store-shell";
import { AccountNav } from "@/components/account/account-nav";
import { Skeleton } from "@/components/ui/skeleton";

async function AccountSessionGuard({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session?.user) {
    const requestHeaders = await headers();
    const callbackUrl = getSafeCallbackUrl(
      requestHeaders.get("x-gnd-pathname"),
      ROUTES.account
    );
    const params = new URLSearchParams({
      reason: "expired",
      callbackUrl,
    });
    redirect(`${ROUTES.login}?${params.toString()}`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <aside className="lg:col-span-3">
        <div className="sticky top-24">
          <AccountNav />
        </div>
      </aside>
      <div className="lg:col-span-9">{children}</div>
    </div>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <StoreShell>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="grid gap-8 lg:grid-cols-12">
              <Skeleton className="h-60 rounded-xl lg:col-span-3" />
              <Skeleton className="h-96 rounded-xl lg:col-span-9" />
            </div>
          }
        >
          <AccountSessionGuard>{children}</AccountSessionGuard>
        </Suspense>
      </div>
    </StoreShell>
  );
}

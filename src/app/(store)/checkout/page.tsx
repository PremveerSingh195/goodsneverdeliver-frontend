import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants";
import { getServerSession } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your shipping, delivery, and order confirmation steps.",
};

async function ProtectedCheckout() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`${ROUTES.login}?reason=expired&callbackUrl=/checkout`);
  }

  return <CheckoutClient customerName={session.user.name} />;
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <ProtectedCheckout />
    </Suspense>
  );
}

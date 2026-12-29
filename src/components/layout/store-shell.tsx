import type { ReactNode } from "react";
import { AnnouncementBar } from "./announcement-bar";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { CartDrawer } from "@/components/cart/cart-drawer";

interface StoreShellProps {
  children: ReactNode;
}

/**
 * Shared storefront chrome including announcement bar, sticky header, slide-over bag drawer, and footer.
 */
export function StoreShell({ children }: StoreShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}

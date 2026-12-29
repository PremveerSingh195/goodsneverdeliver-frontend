"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  User,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { useSignOut } from "@/hooks/use-sign-out";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const ACCOUNT_NAV_ITEMS = [
  { label: "Profile & Overview", href: ROUTES.account, icon: User },
  { label: "Orders", href: ROUTES.accountOrders, icon: Package },
  { label: "Saved Addresses", href: ROUTES.accountAddresses, icon: MapPin },
  { label: "Wishlist", href: ROUTES.accountWishlist, icon: Heart },
] as const;

export function AccountNav() {
  const pathname = usePathname();
  const { signOut, isSigningOut } = useSignOut();

  return (
    <nav
      className="flex flex-col gap-1.5 rounded-xl border border-border/70 bg-card p-3"
      aria-label="Account sections"
    >
      <div className="flex gap-1.5 overflow-x-auto lg:flex-col">
        {ACCOUNT_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === ROUTES.account
              ? pathname === ROUTES.account
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isSigningOut}
        onClick={() => void signOut()}
        className="mt-2 hidden justify-start gap-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive lg:flex"
      >
        <LogOut className="size-4" aria-hidden="true" />
        <span>Sign Out</span>
      </Button>
    </nav>
  );
}

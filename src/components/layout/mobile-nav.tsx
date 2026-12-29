"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, LogOut, Menu, ShoppingBag, User } from "lucide-react";
import { MAIN_NAV_LINKS, ROUTES } from "@/constants";
import { useSignOut } from "@/hooks/use-sign-out";
import { authClient } from "@/lib/auth-client";
import { setCartDrawerOpen } from "@/redux/features/cart/cartSlice";
import { setCurrency } from "@/redux/features/userPreferences/userPreferencesSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import type { CurrencyCode } from "@/types";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/common/logo";

const CURRENCIES: readonly CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];

/**
 * Responsive mobile slide-out navigation drawer with session-aware auth links.
 */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const dispatch = useAppDispatch();
  const currency = useAppSelector((state) => state.userPreferences.currency);
  const { data: session } = authClient.useSession();
  const { signOut, isSigningOut } = useSignOut();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-80 flex-col">
        <SheetHeader className="border-b pb-4 text-left">
          <SheetTitle>
            <Logo />
          </SheetTitle>
        </SheetHeader>

        <nav
          className="flex flex-1 flex-col gap-1 py-4"
          aria-label="Mobile navigation"
        >
          {MAIN_NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              {item.label}
            </Link>
          ))}

          <Separator className="my-3" />

          {session?.user ? (
            <>
              <div className="px-3 py-1.5">
                <p className="truncate text-sm font-medium text-foreground">
                  {session.user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {session.user.email}
                </p>
              </div>
              <Link
                href={ROUTES.account}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <User className="size-4 text-muted-foreground" aria-hidden="true" />
                <span>Account Dashboard</span>
              </Link>
            </>
          ) : (
            <Link
              href={ROUTES.login}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <User className="size-4 text-muted-foreground" aria-hidden="true" />
              <span>Sign In / Register</span>
            </Link>
          )}

          <Link
            href={ROUTES.accountWishlist}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Heart className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>Wishlist</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              dispatch(setCartDrawerOpen(true));
            }}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ShoppingBag
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span>Shopping Bag</span>
          </button>

          {session?.user ? (
            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => void signOut({ onSuccess: () => setOpen(false) })}
              className="mt-2 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : null}
        </nav>

        <div className="border-t pt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Currency
          </p>
          <div className="flex gap-2">
            {CURRENCIES.map((code) => (
              <Button
                key={code}
                type="button"
                size="sm"
                variant={currency === code ? "default" : "outline"}
                onClick={() => dispatch(setCurrency(code))}
                className="flex-1"
              >
                {code}
              </Button>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

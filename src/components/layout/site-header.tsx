"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, LogOut, ShoppingBag, User } from "lucide-react";
import { MAIN_NAV_LINKS, ROUTES } from "@/constants";
import { useMounted } from "@/hooks/use-mounted";
import { useSignOut } from "@/hooks/use-sign-out";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { setCartDrawerOpen } from "@/redux/features/cart/cartSlice";
import { setCurrency } from "@/redux/features/userPreferences/userPreferencesSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  useGetCartQuery,
  useMergeGuestCartMutation,
} from "@/services/api/cartApi";
import { useGetWishlistQuery } from "@/services/api/wishlistApi";
import type { CurrencyCode } from "@/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/common/logo";
import { HeaderSearch } from "./header-search";
import { MobileNav } from "./mobile-nav";

const CURRENCIES: readonly CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];

/**
 * Sticky storefront navigation header with Better Auth session status, search, currency switcher, wishlist, and bag trigger.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const mounted = useMounted();
  const dispatch = useAppDispatch();
  const { signOut, isSigningOut } = useSignOut();

  const { data: session } = authClient.useSession();
  const user = session?.user;
  const mergedForUserRef = useRef<string | null>(null);
  const [mergeGuestCart] = useMergeGuestCartMutation();
  const { data: cart } = useGetCartQuery();
  const { data: wishlistItems = [] } = useGetWishlistQuery(undefined, {
    skip: !user,
  });

  useEffect(() => {
    if (!user?.id) {
      mergedForUserRef.current = null;
      return;
    }
    if (mergedForUserRef.current === user.id) return;
    mergedForUserRef.current = user.id;
    void mergeGuestCart();
  }, [user?.id, mergeGuestCart]);
  const activeCurrency = useAppSelector(
    (state) => state.userPreferences.currency
  );

  const cartCount = mounted ? (cart?.itemCount ?? 0) : 0;
  const wishlistCount = mounted && user ? wishlistItems.length : 0;
  const currency = mounted ? activeCurrency : "INR";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <MobileNav />
          <Logo />
        </div>

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          {MAIN_NAV_LINKS.map((item) => {
            const baseHref = item.href.split("?")[0];
            const isActive =
              pathname === item.href ||
              (baseHref !== "/" &&
                pathname === baseHref &&
                !item.href.includes("?"));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-foreground",
                  isActive
                    ? "text-foreground underline underline-offset-8"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <HeaderSearch />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="hidden gap-1 px-2 text-xs font-medium text-muted-foreground hover:text-foreground sm:inline-flex"
                aria-label={`Select currency (${currency})`}
              >
                <span>{currency}</span>
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Currency</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {CURRENCIES.map((code) => (
                <DropdownMenuItem
                  key={code}
                  onSelect={() => dispatch(setCurrency(code))}
                  className={cn(currency === code && "font-semibold")}
                >
                  {code}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size={user ? "sm" : "icon"}
                className={cn(user && "gap-2 px-2")}
                aria-label="Customer account menu"
              >
                {user ? (
                  <>
                    <span className="flex size-6 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                      {getInitials(user.name)}
                    </span>
                    <span className="hidden max-w-24 truncate text-xs font-medium lg:inline">
                      {user.name.split(" ")[0]}
                    </span>
                  </>
                ) : (
                  <User className="size-4.5" aria-hidden="true" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {user ? (
                <>
                  <DropdownMenuLabel className="font-normal">
                    <div className="space-y-0.5">
                      <p className="truncate text-sm font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.account}>Account Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.accountOrders}>Order History</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.accountAddresses}>Saved Addresses</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.accountWishlist}>Wishlist</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled={isSigningOut}
                    onSelect={() => void signOut()}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 size-4" aria-hidden="true" />
                    Sign Out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.login}>Sign In</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.register}>Create Account</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.account}>Dashboard</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            asChild
            className="relative"
            aria-label={`Wishlist (${wishlistCount} saved items)`}
          >
            <Link href={ROUTES.accountWishlist}>
              <Heart className="size-4.5" aria-hidden="true" />
              {wishlistCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background tabular-nums">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            className="relative"
            aria-label={`Shopping bag (${cartCount} items)`}
          >
            <ShoppingBag className="size-4.5" aria-hidden="true" />
            {cartCount > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background tabular-nums">
                {cartCount}
              </span>
            ) : null}
          </Button>
        </div>
      </div>
    </header>
  );
}

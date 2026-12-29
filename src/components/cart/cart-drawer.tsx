"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES, STORE_CONFIG } from "@/constants";
import { setCartDrawerOpen } from "@/redux/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/services/api/cartApi";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";
import { QuantitySelector } from "@/components/common/quantity-selector";

/**
 * Slide-over quick shopping bag backed directly by AWS PostgreSQL via `cartApi`.
 */
export function CartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.cart.isDrawerOpen);
  const { data: cart } = useGetCartQuery();
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeCartItem] = useRemoveCartItemMutation();

  const visibleItems = cart?.items ?? [];
  const totalQuantity = cart?.itemCount ?? 0;
  const subtotal = cart?.subtotal ?? 0;
  const remainingForFreeShipping = Math.max(
    0,
    STORE_CONFIG.freeShippingThreshold - subtotal
  );
  const shippingProgress = Math.min(
    100,
    (subtotal / STORE_CONFIG.freeShippingThreshold) * 100
  );

  function closeDrawer() {
    dispatch(setCartDrawerOpen(false));
  }

  async function handleQuantityChange(itemId: string, quantity: number) {
    try {
      if (quantity <= 0) {
        await removeCartItem(itemId).unwrap();
      } else {
        await updateCartItem({ itemId, quantity }).unwrap();
      }
    } catch (err) {
      const apiErr = err as { data?: { error?: string } };
      toast.error(apiErr.data?.error ?? "Unable to update bag quantity.");
    }
  }

  async function handleRemove(itemId: string) {
    try {
      await removeCartItem(itemId).unwrap();
    } catch {
      toast.error("Unable to remove item from bag.");
    }
  }

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(nextOpen) => dispatch(setCartDrawerOpen(nextOpen))}
    >
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="flex items-center gap-2 text-base font-semibold">
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span>Shopping Bag ({totalQuantity})</span>
          </SheetTitle>
        </SheetHeader>

        {visibleItems.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-8">
            <EmptyState
              icon={ShoppingBag}
              title="Your bag is empty"
              description="Add products from the catalog to begin your order."
              actionLabel="Explore Catalog"
              actionHref={ROUTES.products}
              onAction={closeDrawer}
              className="w-full border-none bg-transparent"
            />
          </div>
        ) : (
          <>
            <div className="space-y-2 border-b py-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                {remainingForFreeShipping === 0 ? (
                  <span className="font-medium text-success">
                    You unlocked complimentary standard shipping
                  </span>
                ) : (
                  <span>
                    Add{" "}
                    <PriceDisplay
                      price={remainingForFreeShipping}
                      size="sm"
                      className="inline-flex text-xs"
                    />{" "}
                    more for free standard shipping
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-foreground transition-all duration-300"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              <ul className="space-y-4">
                {visibleItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex gap-3.5 border-b border-border/60 pb-4 last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={ROUTES.productDetail(item.productSlug)}
                      onClick={closeDrawer}
                      className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-muted/50"
                    >
                      <Image
                        src={item.imageUrl ?? "/images/products/ceramic-pour-over.jpg"}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={ROUTES.productDetail(item.productSlug)}
                            onClick={closeDrawer}
                            className="line-clamp-1 text-sm font-medium text-foreground hover:underline"
                          >
                            {item.productName}
                          </Link>
                          {item.variantName ? (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.variantName}
                            </p>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => void handleRemove(item.id)}
                          aria-label={`Remove ${item.productName} from bag`}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <QuantitySelector
                          size="sm"
                          value={item.quantity}
                          max={Math.max(item.availableStock, 1)}
                          onChange={(qty) =>
                            void handleQuantityChange(item.id, qty)
                          }
                        />
                        <PriceDisplay price={item.lineTotal} size="sm" />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <SheetFooter className="flex-col gap-3 border-t pt-4 sm:flex-col">
              <div className="flex w-full items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <PriceDisplay price={subtotal} size="md" />
              </div>
              <p className="text-xs text-muted-foreground">
                Shipping and promotional codes calculated server-side.
              </p>
              <Separator />
              <div className="grid w-full grid-cols-2 gap-2.5">
                <Button variant="outline" asChild onClick={closeDrawer}>
                  <Link href={ROUTES.cart}>View Bag</Link>
                </Button>
                <Button asChild onClick={closeDrawer}>
                  <Link href={ROUTES.checkout}>Checkout</Link>
                </Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

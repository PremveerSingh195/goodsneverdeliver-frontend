"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES, STORE_CONFIG } from "@/constants";
import {
  useClearCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/services/api/cartApi";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";
import { QuantitySelector } from "@/components/common/quantity-selector";
import { CouponBox } from "./coupon-box";

export function CartPageClient() {
  const { data: cart, isLoading } = useGetCartQuery();
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeCartItem] = useRemoveCartItemMutation();
  const [clearCart, { isLoading: clearing }] = useClearCartMutation();

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount ?? 0;
  const shippingCost = cart?.shipping ?? 0;
  const total = cart?.total ?? 0;
  const remainingForFreeShipping = Math.max(
    0,
    STORE_CONFIG.freeShippingThreshold - Math.max(0, subtotal - discount)
  );

  async function handleQuantityChange(itemId: string, quantity: number) {
    try {
      if (quantity <= 0) {
        await removeCartItem(itemId).unwrap();
      } else {
        await updateCartItem({ itemId, quantity }).unwrap();
      }
    } catch (err) {
      const apiErr = err as { data?: { error?: string } };
      toast.error(apiErr.data?.error ?? "Unable to update quantity.");
    }
  }

  async function handleRemove(itemId: string) {
    try {
      await removeCartItem(itemId).unwrap();
      toast.info("Item removed.");
    } catch {
      toast.error("Unable to remove item.");
    }
  }

  async function handleClear() {
    try {
      await clearCart().unwrap();
      toast.info("Bag cleared.");
    } catch {
      toast.error("Unable to clear bag.");
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl bg-muted/60" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
            Your Selection
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Shopping Bag
          </h1>
        </div>
        {items.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={clearing}
            onClick={() => void handleClear()}
            className="text-muted-foreground hover:text-destructive"
          >
            Clear Bag
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping bag is currently empty"
          description="Explore our catalog stored in AWS PostgreSQL to start an order."
          actionLabel="Browse Catalog"
          actionHref={ROUTES.products}
          className="py-16"
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Line Items */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-xl border border-border/70 bg-secondary/40 p-4 text-xs">
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium text-success">
                  Complimentary standard shipping unlocked.
                </span>
              ) : (
                <span className="text-muted-foreground">
                  Add{" "}
                  <PriceDisplay
                    price={remainingForFreeShipping}
                    size="sm"
                    className="inline-flex text-xs"
                  />{" "}
                  more for free standard shipping.
                </span>
              )}
            </div>

            {cart?.couponWarning ? (
              <div className="rounded-xl border border-warm/40 bg-warm/10 p-3.5 text-xs text-foreground">
                {cart.couponWarning}
              </div>
            ) : null}

            <ul className="divide-y rounded-xl border border-border/70 bg-card">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <Link
                      href={ROUTES.productDetail(item.productSlug)}
                      className="relative size-24 shrink-0 overflow-hidden rounded-lg border bg-muted/50"
                    >
                      <Image
                        src={item.imageUrl ?? "/images/products/ceramic-pour-over.jpg"}
                        alt={item.productName}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="space-y-1">
                      <Link
                        href={ROUTES.productDetail(item.productSlug)}
                        className="text-base font-medium text-foreground hover:underline"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {item.variantName ? `${item.variantName} · ` : ""}
                        SKU: {item.sku}
                      </p>
                      <PriceDisplay price={item.unitPrice} size="sm" />
                      {!item.isAvailable ? (
                        <p className="text-xs text-destructive">
                          Only {item.availableStock} left in stock
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <QuantitySelector
                      value={item.quantity}
                      max={Math.max(item.availableStock, 1)}
                      onChange={(qty) =>
                        void handleQuantityChange(item.id, qty)
                      }
                    />
                    <div className="min-w-20 text-right">
                      <PriceDisplay price={item.lineTotal} size="md" />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => void handleRemove(item.id)}
                      aria-label={`Remove ${item.productName} from bag`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-xl border border-border/80 bg-card p-6">
              <h2 className="text-lg font-semibold tracking-tight">
                Order Summary
              </h2>

              <CouponBox />

              <Separator />

              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>
                    <PriceDisplay price={subtotal} size="sm" />
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">
                    Shipping
                    {cart?.selectedShippingMethod
                      ? ` (${cart.selectedShippingMethod.name})`
                      : ""}
                  </dt>
                  <dd className="font-medium">
                    {shippingCost === 0 ? (
                      <span className="text-success">Free</span>
                    ) : (
                      <PriceDisplay price={shippingCost} size="sm" />
                    )}
                  </dd>
                </div>
                {discount > 0 ? (
                  <div className="flex items-center justify-between text-success">
                    <dt>Discount</dt>
                    <dd className="font-medium tabular-nums">
                      -
                      <PriceDisplay
                        price={discount}
                        size="sm"
                        className="inline-flex text-success"
                      />
                    </dd>
                  </div>
                ) : null}
              </dl>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-base font-semibold">Total</span>
                <PriceDisplay price={total} size="lg" />
              </div>

              <Button asChild size="lg" className="w-full">
                <Link href={ROUTES.checkout}>
                  Proceed to Checkout
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link href={ROUTES.products}>Continue Shopping</Link>
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

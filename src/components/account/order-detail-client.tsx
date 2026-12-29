"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, PackageX } from "lucide-react";
import { ROUTES } from "@/constants";
import { useGetOrderByIdQuery } from "@/services/api/ordersApi";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";

interface OrderDetailClientProps {
  orderId: string;
}

export function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const { data: order, isLoading, isError } = useGetOrderByIdQuery(orderId);

  if (isLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (isError || !order) {
    return (
      <EmptyState
        icon={PackageX}
        title="Order not found"
        description="We could not locate that order under your account."
        actionLabel="Back to Orders"
        actionHref={ROUTES.accountOrders}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div className="space-y-1">
          <Link
            href={ROUTES.accountOrders}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold tracking-tight">
              {order.orderNumber}
            </h1>
            <Badge className="capitalize">{order.status}</Badge>
            <Badge variant="outline">Payment: {order.paymentStatus}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Placed{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        {order.trackingNumber ? (
          <div className="rounded-lg border bg-secondary/40 px-3.5 py-2 text-xs">
            <span className="text-muted-foreground">
              {order.carrier ? `${order.carrier} · ` : ""}Tracking:{" "}
            </span>
            <code className="font-mono font-semibold text-foreground">
              {order.trackingNumber}
            </code>
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Shipping Address
          </h2>
          <p className="mt-2 font-medium">{order.shippingAddress.fullName}</p>
          <p className="mt-1 text-muted-foreground">
            {order.shippingAddress.line1}
            {order.shippingAddress.line2
              ? `, ${order.shippingAddress.line2}`
              : ""}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country} · {order.shippingAddress.phone}
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Delivery &amp; Payment
          </h2>
          <p className="mt-2 font-medium">{order.shippingMethodName}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Payment status: {order.paymentStatus}
          </p>
          {order.couponCode ? (
            <Badge variant="secondary" className="mt-2 font-mono text-xs">
              Promo: {order.couponCode}
            </Badge>
          ) : null}
        </div>

        <div className="rounded-xl border bg-card p-5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Summary
          </h2>
          <dl className="mt-2 space-y-1.5">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>
                <PriceDisplay price={order.subtotal} size="sm" />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd>
                {order.shippingCost === 0 ? (
                  <span className="text-success">Free</span>
                ) : (
                  <PriceDisplay price={order.shippingCost} size="sm" />
                )}
              </dd>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between text-success">
                <dt>Discount</dt>
                <dd>
                  -<PriceDisplay price={order.discount} size="sm" />
                </dd>
              </div>
            ) : null}
            <Separator className="my-2" />
            <div className="flex justify-between font-semibold">
              <dt>Total</dt>
              <dd>
                <PriceDisplay price={order.total} size="md" />
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold">Items</h2>
        </div>
        <ul className="divide-y">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 p-5"
            >
              <div className="flex items-center gap-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border bg-muted/50">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty {item.quantity}
                    {item.variantName ? ` · ${item.variantName}` : ""} · SKU:{" "}
                    {item.sku}
                  </p>
                </div>
              </div>
              <PriceDisplay price={item.totalPrice} size="sm" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

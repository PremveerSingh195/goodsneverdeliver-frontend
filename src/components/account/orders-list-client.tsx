"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Package, Truck } from "lucide-react";
import { ROUTES } from "@/constants";
import { useGetOrdersQuery } from "@/services/api/ordersApi";
import type { Order, OrderStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";

const STATUS_BADGE_MAP: Record<
  OrderStatus,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  pending: { label: "Pending", variant: "outline" },
  confirmed: { label: "Confirmed", variant: "secondary" },
  processing: { label: "Processing", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  delivered: { label: "Delivered", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  returned: { label: "Returned", variant: "outline" },
};

const TRACKING_STEPS: readonly OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

export function OrdersListClient() {
  const { data: orders = [], isLoading } = useGetOrdersQuery();
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b pb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Order History</h1>
        <p className="text-sm text-muted-foreground">
          Review past purchases, view receipts, and track active shipments.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders placed yet"
          description="When you complete a checkout, your orders and shipment tracking details will appear here."
          actionLabel="Browse Catalog"
          actionHref={ROUTES.products}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusMeta = STATUS_BADGE_MAP[order.status] ?? {
              label: order.status,
              variant: "outline" as const,
            };
            return (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold">
                      {order.orderNumber}
                    </span>
                    <Badge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      Payment: {order.paymentStatus}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    · {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    items
                  </p>
                  <div className="text-sm font-semibold">
                    Total: <PriceDisplay price={order.total} size="sm" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTrackingOrder(order)}
                  >
                    <Truck className="size-4" aria-hidden="true" />
                    Track Order
                  </Button>
                  <Button size="sm" asChild>
                    <Link href={ROUTES.accountOrderDetail(order.id)}>
                      View Details
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(trackingOrder)}
        onOpenChange={(open) => {
          if (!open) setTrackingOrder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Track Order {trackingOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              Tracking ID:{" "}
              <code className="font-mono text-foreground">
                {trackingOrder?.trackingNumber ?? "Pending dispatch"}
              </code>
            </DialogDescription>
          </DialogHeader>

          {trackingOrder ? (
            <ol className="space-y-3 pt-2">
              {TRACKING_STEPS.map((stage, index) => {
                const currentIdx = TRACKING_STEPS.indexOf(trackingOrder.status);
                const reached =
                  trackingOrder.status !== "cancelled" &&
                  trackingOrder.status !== "returned" &&
                  index <= currentIdx;
                return (
                  <li
                    key={stage}
                    className="flex items-center justify-between rounded-lg border p-3 text-sm"
                  >
                    <span className="font-medium capitalize">{stage}</span>
                    <Badge variant={reached ? "default" : "outline"}>
                      {reached ? "Reached" : "Upcoming"}
                    </Badge>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

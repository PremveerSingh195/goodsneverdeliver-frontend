import type { Metadata } from "next";
import { OrderDetailClient } from "@/components/account/order-detail-client";

export const metadata: Metadata = {
  title: "Order Details",
  description: "Detailed item breakdown, shipping address, and delivery tracking.",
};

export default async function AccountOrderDetailPage({
  params,
}: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  return <OrderDetailClient orderId={id} />;
}

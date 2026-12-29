import type { Metadata } from "next";
import { OrdersListClient } from "@/components/account/orders-list-client";

export const metadata: Metadata = {
  title: "Order History",
  description: "View your past orders and track shipment progress.",
};

export default function AccountOrdersPage() {
  return <OrdersListClient />;
}

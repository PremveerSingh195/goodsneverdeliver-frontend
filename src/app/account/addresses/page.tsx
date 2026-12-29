import type { Metadata } from "next";
import { AddressesClient } from "@/components/account/addresses-client";

export const metadata: Metadata = {
  title: "Saved Addresses",
  description: "Manage your saved shipping addresses.",
};

export default function AccountAddressesPage() {
  return <AddressesClient />;
}

import type { Metadata } from "next";
import { WishlistClient } from "@/components/account/wishlist-client";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Review your saved GoodsNeverDeliver products.",
};

export default function AccountWishlistPage() {
  return <WishlistClient />;
}

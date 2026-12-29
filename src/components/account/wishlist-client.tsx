"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { setCartDrawerOpen } from "@/redux/features/cart/cartSlice";
import { useAppDispatch } from "@/redux/hooks";
import { useAddCartItemMutation } from "@/services/api/cartApi";
import {
  useClearWishlistMutation,
  useGetWishlistQuery,
  useRemoveWishlistItemMutation,
} from "@/services/api/wishlistApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";

export function WishlistClient() {
  const dispatch = useAppDispatch();
  const { data: items = [], isLoading } = useGetWishlistQuery();
  const [removeItem] = useRemoveWishlistItemMutation();
  const [clearWishlist, { isLoading: clearing }] = useClearWishlistMutation();
  const [addCartItem] = useAddCartItemMutation();

  async function handleRemove(productId: string, name: string) {
    try {
      await removeItem(productId).unwrap();
      toast.success(`Removed ${name} from wishlist.`);
    } catch {
      toast.error("Unable to remove item from wishlist.");
    }
  }

  async function handleClear() {
    try {
      await clearWishlist().unwrap();
      toast.info("Wishlist cleared.");
    } catch {
      toast.error("Unable to clear wishlist.");
    }
  }

  async function handleMoveToCart(
    productId: string,
    variantId: string | null,
    name: string
  ) {
    try {
      await addCartItem({
        productId,
        variantId: variantId ?? undefined,
        quantity: 1,
      }).unwrap();
      toast.success(`Added ${name} to bag.`, {
        action: {
          label: "View bag",
          onClick: () => dispatch(setCartDrawerOpen(true)),
        },
      });
    } catch (err) {
      const apiErr = err as { data?: { error?: string } };
      toast.error(apiErr.data?.error ?? "Unable to add item to bag.");
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Wishlist</h1>
          <p className="text-sm text-muted-foreground">
            Saved items stored in your account ({items.length}).
          </p>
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
            Clear Wishlist
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for quick access."
          actionLabel="Explore Catalog"
          actionHref={ROUTES.products}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card"
            >
              <Link
                href={ROUTES.productDetail(item.productSlug)}
                className="relative aspect-[4/5] w-full overflow-hidden bg-muted/50"
              >
                <Image
                  src={item.imageUrl ?? "/images/products/ceramic-pour-over.jpg"}
                  alt={item.productName}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
                {!item.inStock ? (
                  <Badge
                    variant="secondary"
                    className="absolute top-3 left-3 bg-background/90"
                  >
                    Out of Stock
                  </Badge>
                ) : null}
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1">
                  <Link
                    href={ROUTES.productDetail(item.productSlug)}
                    className="line-clamp-1 text-sm font-medium hover:underline"
                  >
                    {item.productName}
                  </Link>
                  <PriceDisplay
                    price={item.price}
                    compareAtPrice={item.compareAtPrice ?? undefined}
                    size="sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="flex-1"
                    disabled={!item.inStock}
                    onClick={() =>
                      void handleMoveToCart(
                        item.productId,
                        item.variantId,
                        item.productName
                      )
                    }
                  >
                    <ShoppingBag className="size-3.5" aria-hidden="true" />
                    Add to Bag
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="outline"
                    onClick={() =>
                      void handleRemove(item.productId, item.productName)
                    }
                    aria-label={`Remove ${item.productName} from wishlist`}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

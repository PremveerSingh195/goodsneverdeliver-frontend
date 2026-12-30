"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { calculateDiscountPercentage } from "@/lib/format";
import { cn } from "@/lib/utils";
import { setCartDrawerOpen } from "@/redux/features/cart/cartSlice";
import { useAppDispatch } from "@/redux/hooks";
import { useAddCartItemMutation } from "@/services/api/cartApi";
import {
  useAddWishlistItemMutation,
  useGetWishlistQuery,
  useRemoveWishlistItemMutation,
} from "@/services/api/wishlistApi";
import type { Product } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PriceDisplay } from "@/components/common/price-display";
import { RatingStars } from "@/components/common/rating-stars";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  className?: string;
}

/**
 * Editorial storefront product card synced directly with AWS PostgreSQL cart & wishlist APIs.
 */
export function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const { data: wishlistItems = [] } = useGetWishlistQuery(undefined, {
    skip: !user,
  });
  const [addWishlistItem] = useAddWishlistItemMutation();
  const [removeWishlistItem] = useRemoveWishlistItemMutation();
  const [addCartItem, { isLoading: addingToCart }] = useAddCartItemMutation();

  const isWishlisted =
    Boolean(user) &&
    wishlistItems.some((item) => item.productId === product.id);

  const discountPercent = calculateDiscountPercentage(
    product.price,
    product.compareAtPrice
  );
  const primaryImage =
    product.images[0] ?? "/images/products/ceramic-pour-over.jpg";
  const detailHref = ROUTES.productDetail(product.slug);

  const defaultVariant =
    product.variants.find((v) => v.isActive && v.stock > 0) ??
    product.variants[0];

  async function handleToggleWishlist() {
    if (!user) {
      toast.info("Sign in to save items to your wishlist.");
      router.push(
        `${ROUTES.login}?callbackUrl=${encodeURIComponent(detailHref)}`
      );
      return;
    }

    try {
      if (isWishlisted) {
        await removeWishlistItem(product.id).unwrap();
        toast.success(`Removed ${product.name} from wishlist`);
      } else {
        await addWishlistItem({
          productId: product.id,
          variantId: defaultVariant?.id,
        }).unwrap();
        toast.success(`Saved ${product.name} to wishlist`);
      }
    } catch (err) {
      const apiErr = err as { data?: { error?: string } };
      toast.error(apiErr.data?.error ?? "Unable to update wishlist.");
    }
  }

  async function handleQuickAdd() {
    if (!product.inStock) return;

    try {
      await addCartItem({
        productId: product.id,
        variantId: defaultVariant?.id,
        quantity: 1,
      }).unwrap();

      toast.success(`Added ${product.name} to bag`, {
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

  return (
    <article
      className={cn(
        "group flex flex-col rounded-xl border border-border/70 bg-card transition-colors duration-200 hover:border-border",
        className
      )}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-xl bg-muted/50">
        <Link
          href={detailHref}
          className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          aria-label={`View ${product.name}`}
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left status tags */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {!product.inStock ? (
            <Badge
              variant="secondary"
              className="bg-background/90 backdrop-blur-xs"
            >
              Sold Out
            </Badge>
          ) : discountPercent ? (
            <Badge
              variant="destructive"
              className="border border-destructive/20 bg-background/95 text-destructive"
            >
              -{discountPercent}%
            </Badge>
          ) : product.isBestSeller ? (
            <Badge
              variant="secondary"
              className="bg-background/90 backdrop-blur-xs"
            >
              Best Seller
            </Badge>
          ) : product.isFeatured ? (
            <Badge
              variant="secondary"
              className="bg-background/90 backdrop-blur-xs"
            >
              Featured
            </Badge>
          ) : null}
        </div>

        {/* Top-right wishlist toggle */}
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          onClick={() => void handleToggleWishlist()}
          className={cn(
            "absolute top-3 right-3 rounded-full bg-background/85 shadow-xs backdrop-blur-xs hover:bg-background",
            isWishlisted && "text-destructive"
          )}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
        >
          <Heart
            className={cn("size-4", isWishlisted && "fill-current")}
            aria-hidden="true"
          />
        </Button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
              {product.categoryName}
            </span>
            {product.colors && product.colors.length > 0 ? (
              <div
                className="flex items-center gap-1"
                aria-label="Available finishes"
              >
                {product.colors.slice(0, 3).map((color) => (
                  <span
                    key={color.name}
                    title={color.name}
                    className="size-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <Link
            href={detailHref}
            className="line-clamp-1 block text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>

          {product.seller ? (
            <Link
              href={`/products?seller=${encodeURIComponent(product.seller.storeSlug)}`}
              className="line-clamp-1 block text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Sold by {product.seller.storeName}
            </Link>
          ) : null}

          <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <PriceDisplay
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            size="sm"
          />

          <Button
            type="button"
            size="sm"
            variant={product.inStock ? "default" : "outline"}
            disabled={!product.inStock || addingToCart}
            onClick={() => void handleQuickAdd()}
            aria-label={
              product.inStock
                ? `Add ${product.name} to bag`
                : `${product.name} is out of stock`
            }
          >
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            <span>{product.inStock ? "Add" : "Sold Out"}</span>
          </Button>
        </div>
      </div>
    </article>
  );
}

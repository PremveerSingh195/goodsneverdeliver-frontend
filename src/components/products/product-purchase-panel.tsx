"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, ShieldCheck, ShoppingBag, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { setCartDrawerOpen } from "@/redux/features/cart/cartSlice";
import { recordRecentlyViewed } from "@/redux/features/userPreferences/userPreferencesSlice";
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
import { Separator } from "@/components/ui/separator";
import { PriceDisplay } from "@/components/common/price-display";
import { QuantitySelector } from "@/components/common/quantity-selector";
import { RatingStars } from "@/components/common/rating-stars";

interface ProductPurchasePanelProps {
  product: Product;
}

/**
 * Interactive variant, quantity, add-to-bag, wishlist, and specification panel backed by PostgreSQL.
 */
export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const { data: wishlistItems = [] } = useGetWishlistQuery(undefined, {
    skip: !user,
  });
  const [addWishlistItem] = useAddWishlistItemMutation();
  const [removeWishlistItem] = useRemoveWishlistItemMutation();
  const [addCartItem, { isLoading: adding }] = useAddCartItemMutation();

  const isWishlisted =
    Boolean(user) &&
    wishlistItems.some((item) => item.productId === product.id);

  const initialVariant =
    product.variants.find((v) => v.isActive && v.stock > 0) ??
    product.variants[0] ??
    null;

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    initialVariant?.id ?? null
  );
  const [quantity, setQuantity] = useState(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? initialVariant;

  const activePrice = selectedVariant?.price ?? product.price;
  const activeCompareAt =
    selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const activeStock = selectedVariant
    ? selectedVariant.stock
    : product.stockCount;
  const inStock = activeStock > 0;

  useEffect(() => {
    dispatch(recordRecentlyViewed(product.id));
  }, [dispatch, product.id]);

  async function handleAddToCart() {
    if (!inStock) return;
    if (product.variants.length > 0 && !selectedVariant) {
      toast.error("Please select a variant.");
      return;
    }

    try {
      await addCartItem({
        productId: product.id,
        variantId: selectedVariant?.id,
        quantity,
      }).unwrap();

      toast.success(`Added ${quantity} × ${product.name} to bag`, {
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

  async function handleWishlistToggle() {
    if (!user) {
      toast.info("Sign in to save items to your wishlist.");
      router.push(
        `${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.productDetail(product.slug))}`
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
          variantId: selectedVariant?.id,
        }).unwrap();
        toast.success(`Saved ${product.name} to wishlist`);
      }
    } catch (err) {
      const apiErr = err as { data?: { error?: string } };
      toast.error(apiErr.data?.error ?? "Unable to update wishlist.");
    }
  }

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href={ROUTES.products} className="hover:text-foreground">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={ROUTES.categoryDetail(product.categorySlug)}
          className="hover:text-foreground"
        >
          {product.categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {product.brandName ? (
            <Badge variant="outline">{product.brandName}</Badge>
          ) : null}
          {product.isBestSeller ? (
            <Badge variant="secondary">Best Seller</Badge>
          ) : null}
          {product.isFeatured ? (
            <Badge variant="secondary">Featured</Badge>
          ) : null}
          <Badge
            variant={inStock ? "outline" : "destructive"}
            className={cn(inStock && "border-success/40 text-success")}
          >
            {!inStock
              ? "Currently Sold Out"
              : `In Stock (${activeStock} available)`}
          </Badge>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {product.name}
        </h1>

        {product.seller ? (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Store className="size-4 shrink-0" aria-hidden="true" />
            <span>Sold by</span>
            <Link
              href={`/products?seller=${encodeURIComponent(product.seller.storeSlug)}`}
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              {product.seller.storeName}
            </Link>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          <RatingStars
            rating={product.rating}
            reviewCount={product.reviewCount}
            size="md"
          />
          <a
            href="#reviews"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Read reviews
          </a>
        </div>

        <div className="pt-1">
          <PriceDisplay
            price={activePrice}
            compareAtPrice={activeCompareAt}
            size="lg"
            showDiscountBadge
          />
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
        {product.description}
      </p>

      <Separator />

      {/* Backend Variants Selector */}
      {product.variants.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Variant:{" "}
            <span className="font-medium text-foreground">
              {selectedVariant?.name ?? "Select option"}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => {
              const active = selectedVariant?.id === variant.id;
              const disabled = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setSelectedVariantId(variant.id);
                    setQuantity(1);
                  }}
                  aria-pressed={active}
                  className={cn(
                    "rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground hover:border-foreground/50"
                  )}
                >
                  {variant.name}
                  {disabled ? " (Sold Out)" : ""}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Quantity & Primary Actions */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <QuantitySelector
            value={quantity}
            max={Math.max(activeStock, 1)}
            onChange={setQuantity}
            disabled={!inStock}
          />
          <Button
            type="button"
            size="lg"
            className="min-w-[200px] flex-1"
            disabled={!inStock || adding}
            onClick={() => void handleAddToCart()}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            {inStock ? "Add to Shopping Bag" : "Out of Stock"}
          </Button>
          <Button
            type="button"
            size="icon-lg"
            variant="outline"
            onClick={() => void handleWishlistToggle()}
            aria-label={
              isWishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            aria-pressed={isWishlisted}
            className={cn(
              isWishlisted && "border-destructive/40 text-destructive"
            )}
          >
            <Heart
              className={cn("size-4.5", isWishlisted && "fill-current")}
              aria-hidden="true"
            />
          </Button>
        </div>

        <div className="grid gap-2 rounded-xl border border-border/70 bg-secondary/35 p-4 text-xs text-muted-foreground sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Truck
              className="size-4 shrink-0 text-foreground"
              aria-hidden="true"
            />
            <span>Free standard shipping over ₹1,499</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="size-4 shrink-0 text-foreground"
              aria-hidden="true"
            />
            <span>30-day returns &amp; buyer protection</span>
          </div>
        </div>
      </div>

      {/* Technical Specifications */}
      {product.specifications.length > 0 ? (
        <div className="space-y-3 pt-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Specifications
          </h2>
          <dl className="divide-y rounded-xl border border-border/70 bg-card">
            {product.specifications.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-3 gap-4 px-4 py-3 text-sm"
              >
                <dt className="font-medium text-muted-foreground">
                  {spec.label}
                </dt>
                <dd className="col-span-2 flex items-center gap-1.5 text-foreground">
                  <Check
                    className="size-3.5 shrink-0 text-muted-foreground/60"
                    aria-hidden="true"
                  />
                  <span>{spec.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  );
}

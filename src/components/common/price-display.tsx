"use client";

import { useMounted } from "@/hooks/use-mounted";
import { calculateDiscountPercentage, formatPrice } from "@/lib/format";
import { useAppSelector } from "@/redux/hooks";
import { cn } from "@/lib/utils";

interface PriceDisplayProps {
  price: number;
  compareAtPrice?: number;
  size?: "sm" | "md" | "lg";
  showDiscountBadge?: boolean;
  className?: string;
}

/**
 * Hydration-safe currency-aware price display with optional strikethrough & savings percentage.
 */
export function PriceDisplay({
  price,
  compareAtPrice,
  size = "md",
  showDiscountBadge = false,
  className,
}: PriceDisplayProps) {
  const mounted = useMounted();
  const activeCurrency = useAppSelector(
    (state) => state.userPreferences.currency
  );
  const currency = mounted ? activeCurrency : "INR";
  const discount = calculateDiscountPercentage(price, compareAtPrice);

  const priceSizeClass =
    size === "sm"
      ? "text-sm font-medium"
      : size === "lg"
        ? "text-2xl font-semibold"
        : "text-base font-medium";

  return (
    <div className={cn("inline-flex flex-wrap items-baseline gap-2", className)}>
      <span className={cn("tabular-nums text-foreground", priceSizeClass)}>
        {formatPrice(price, currency)}
      </span>
      {compareAtPrice && compareAtPrice > price ? (
        <span className="text-xs tabular-nums text-muted-foreground line-through">
          {formatPrice(compareAtPrice, currency)}
        </span>
      ) : null}
      {showDiscountBadge && discount ? (
        <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
          -{discount}%
        </span>
      ) : null}
    </div>
  );
}

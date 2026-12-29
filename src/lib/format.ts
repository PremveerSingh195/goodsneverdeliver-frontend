import { CURRENCY_RATES, STORE_CONFIG } from "@/constants";
import type { CurrencyCode } from "@/types";

/**
 * Formats an INR base amount into the active storefront currency with locale-aware precision.
 */
export function formatPrice(
  amountInInr: number,
  currency: CurrencyCode = STORE_CONFIG.baseCurrency
): string {
  const { rate, locale } = CURRENCY_RATES[currency];
  const converted = amountInInr * rate;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: converted % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(converted);
}

/**
 * Computes percentage savings when `compareAtPrice` exceeds `price`.
 */
export function calculateDiscountPercentage(
  price: number,
  compareAtPrice?: number
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) {
    return null;
  }
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

/**
 * Extracts up to two uppercase initials for user avatars.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

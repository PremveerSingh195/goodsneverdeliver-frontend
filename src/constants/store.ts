import type { CurrencyCode } from "@/types";

export const STORE_CONFIG = {
  brandName: "GoodsNeverDeliver",
  shortMark: "GND",
  brandTagline: "Curated Marketplace — Powered by AWS PostgreSQL",
  brandDescription:
    "Your modern marketplace for electronics, audio gear, footwear, and everyday essentials.",
  supportEmail: "support@goodsneverdeliver.example",
  baseCurrency: "INR" as CurrencyCode,
  freeShippingThreshold: 1499,
  defaultPageSize: 12,
  maxRecentlyViewed: 8,
  announcementText:
    "Free standard shipping on orders over ₹1,499 · Try WELCOME10 or FLAT500 at checkout",
} as const;

export const CURRENCY_RATES: Record<
  CurrencyCode,
  { symbol: string; rate: number; locale: string }
> = {
  INR: { symbol: "₹", rate: 1, locale: "en-IN" },
  USD: { symbol: "$", rate: 0.012, locale: "en-US" },
  EUR: { symbol: "€", rate: 0.011, locale: "de-DE" },
  GBP: { symbol: "£", rate: 0.0094, locale: "en-GB" },
} as const;

export const STORAGE_KEYS = {
  preferences: "gnd_preferences_v1",
} as const;

export const MAIN_NAV_LINKS = [
  { label: "Shop All", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Best Sellers", href: "/products?sort=best-selling" },
  { label: "New Arrivals", href: "/products?sort=newest" },
] as const;

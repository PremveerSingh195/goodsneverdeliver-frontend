import Link from "next/link";
import { Globe, Mail, Share2 } from "lucide-react";
import { ROUTES, STORE_CONFIG } from "@/constants";
import { publicEnv } from "@/lib/env";
import { Logo } from "@/components/common/logo";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Separator } from "@/components/ui/separator";

const FOOTER_SHOP_LINKS = [
  { label: "All Products", href: ROUTES.products },
  { label: "Categories", href: ROUTES.categories },
  { label: "Digital Downloads", href: "/products?productType=digital" },
  { label: "Physical Goods", href: "/products?productType=physical" },
] as const;

const FOOTER_ACCOUNT_LINKS = [
  { label: "My Account", href: ROUTES.account },
  { label: "Order History", href: ROUTES.accountOrders },
  { label: "Saved Wishlist", href: ROUTES.accountWishlist },
  { label: "Shopping Bag", href: ROUTES.cart },
] as const;

const FOOTER_SUPPORT_LINKS = [
  { label: "Shipping & Delivery", href: "/products", external: false },
  { label: "Returns & Care", href: "/categories", external: false },
  { label: "Become a Seller", href: `${publicEnv.crmUrl}/become-a-seller`, external: true },
  { label: "Seller CRM", href: `${publicEnv.crmUrl}/login`, external: true },
] as const;

/**
 * Editorial multi-column storefront footer with newsletter form and navigation links.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {STORE_CONFIG.brandDescription}
            </p>
            <div className="max-w-sm pt-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                Join the dispatch
              </p>
              <NewsletterForm />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Shop
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_SHOP_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Account
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_ACCOUNT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Studio
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_SUPPORT_LINKS.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col items-start justify-between gap-4 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            &copy; 2026 {STORE_CONFIG.brandName}. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
              aria-label="Email support"
            >
              <Mail className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{STORE_CONFIG.supportEmail}</span>
            </a>
            <Link
              href={ROUTES.products}
              aria-label="GoodsNeverDeliver Instagram showcase"
              className="transition-colors hover:text-foreground"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </Link>
            <Link
              href={ROUTES.categories}
              aria-label="GoodsNeverDeliver global shipping"
              className="transition-colors hover:text-foreground"
            >
              <Globe className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={ROUTES.home}
              aria-label="Share GoodsNeverDeliver storefront"
              className="transition-colors hover:text-foreground"
            >
              <Share2 className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

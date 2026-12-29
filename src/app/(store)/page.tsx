import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Zap } from "lucide-react";
import { ROUTES } from "@/constants";
import {
  fetchStorefrontCategories,
  fetchStorefrontCollections,
  fetchStorefrontProducts,
} from "@/lib/storefront-server";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/common/section-header";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { ProductCard } from "@/components/products/product-card";

async function HomeCatalogSections() {
  await connection();
  const [categories, collections, bestSellersPage, newArrivalsPage] =
    await Promise.all([
      fetchStorefrontCategories(),
      fetchStorefrontCollections(),
      fetchStorefrontProducts({ sort: "best-selling", pageSize: 4 }),
      fetchStorefrontProducts({ sort: "newest", pageSize: 4 }),
    ]);

  const bestSellers = bestSellersPage.items;
  const newArrivals = newArrivalsPage.items;

  return (
    <>
      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Departments"
          title="Shop by Department"
          description="Explore categories fetched directly from AWS RDS PostgreSQL."
          actionLabel="All departments"
          actionHref={ROUTES.categories}
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={ROUTES.categoryDetail(category.slug)}
              className="group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-colors duration-200 hover:border-foreground/30"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/50">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-0.5 p-3.5">
                <h3 className="text-sm font-medium text-foreground">
                  {category.name}
                </h3>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {category.productCount} products
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Top Rated"
          title="Popular Picks"
          description="Customer favorites backed by live PostgreSQL inventory and reviews."
          actionLabel="Shop all products"
          actionHref={ROUTES.products}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Promotional Banners */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border/70 bg-secondary/60 p-8 sm:p-10">
            <div className="space-y-2.5">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
                Welcome Offer
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                10% Off Your First Order
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Apply code{" "}
                <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs text-foreground">
                  WELCOME10
                </code>{" "}
                at checkout (up to ₹1,500 off on orders above ₹999).
              </p>
            </div>
            <div>
              <Button variant="default" asChild>
                <Link href={ROUTES.products}>
                  Shop Now
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border/70 bg-primary p-8 text-primary-foreground sm:p-10">
            <div className="space-y-2.5">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-primary-foreground/70">
                Marketplace Member Deal
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Flat ₹500 Off Orders Over ₹3,999
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-primary-foreground/80">
                Use code{" "}
                <code className="rounded bg-primary-foreground/15 px-1.5 py-0.5 font-mono text-xs text-primary-foreground">
                  FLAT500
                </code>{" "}
                across audio gear, footwear, and keyboards.
              </p>
            </div>
            <div>
              <Button
                variant="secondary"
                asChild
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              >
                <Link href="/products?minPrice=3999">
                  Shop Deals Over ₹3,999
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Just Added"
          title="New Arrivals"
          description="Latest releases in our GoodsNeverDeliver catalog."
          actionLabel="View all arrivals"
          actionHref="/products?sort=newest"
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Collections */}
      <section
        id="collections"
        className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8"
      >
        <SectionHeader
          eyebrow="Curated Hubs"
          title="Featured Collections"
          description="Live groupings computed directly from our PostgreSQL catalog."
          actionLabel="Browse full marketplace"
          actionHref={ROUTES.products}
        />

        <div className="grid gap-6 md:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/products?collection=${encodeURIComponent(collection.slug)}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-foreground/30"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/50">
                <Image
                  src={collection.image}
                  alt={collection.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">
                    {collection.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {collection.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 group-hover:underline">
                  {collection.ctaLabel}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export default function StoreHomePage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Editorial Marketplace Hero Banner */}
      <section className="border-b border-border/70 bg-secondary/45">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="space-y-6 lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
              GoodsNeverDeliver Marketplace
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Everything you need, shipped fast and reliably.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              Shop audio gear, electronics, footwear, and everyday essentials
              powered end-to-end by AWS PostgreSQL and Prisma at
              GoodsNeverDeliver.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" asChild>
                <Link href={ROUTES.products}>
                  Shop All Products
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href={ROUTES.categories}>Browse Departments</Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Truck
                  className="size-4 shrink-0 text-foreground"
                  aria-hidden="true"
                />
                <span>Free over ₹1,499</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap
                  className="size-4 shrink-0 text-foreground"
                  aria-hidden="true"
                />
                <span>Live inventory</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="size-4 shrink-0 text-foreground"
                  aria-hidden="true"
                />
                <span>Buyer protection</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/70 bg-muted">
              <Image
                src="/images/hero-marketplace.jpg"
                alt="GoodsNeverDeliver marketplace showcase featuring electronics, home essentials, and everyday gear"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        }
      >
        <HomeCatalogSections />
      </Suspense>

      {/* Newsletter Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-border/80 bg-secondary/40 p-8 sm:p-12 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
              Marketplace Deals &amp; Drops
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Get notified on flash deals, tech launches &amp; new drops.
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              Weekly highlights across audio, electronics, and footwear.
            </p>
          </div>
          <div className="lg:col-span-5">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}

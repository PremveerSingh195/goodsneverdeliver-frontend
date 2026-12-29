import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants";
import {
  fetchStorefrontCategories,
  fetchStorefrontCollections,
} from "@/lib/storefront-server";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/common/section-header";

export const metadata: Metadata = {
  title: "Categories & Collections",
  description:
    "Explore GoodsNeverDeliver departments powered by AWS RDS PostgreSQL.",
};

async function CategoriesContent() {
  await connection();
  const [categories, collections] = await Promise.all([
    fetchStorefrontCategories(),
    fetchStorefrontCollections(),
  ]);

  return (
    <>
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={ROUTES.categoryDetail(category.slug)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-foreground/30"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/50">
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold tracking-tight">
                    {category.name}
                  </h2>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {category.productCount} items
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 group-hover:underline">
                Browse {category.name}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </section>

      <section className="space-y-8 border-t pt-12">
        <SectionHeader
          eyebrow="Curated Edits"
          title="Featured Collections"
          description="Live groupings across the GoodsNeverDeliver catalog."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/products?collection=${encodeURIComponent(collection.slug)}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-colors hover:border-foreground/30"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/50">
                <Image
                  src={collection.image}
                  alt={collection.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-1.5 p-5">
                <h3 className="font-semibold tracking-tight">
                  {collection.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {collection.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b pb-8">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
          Departments
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Shop by Category
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Browse products organized across our live PostgreSQL departments.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCatalogClient } from "@/components/products/product-catalog-client";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse curated stoneware, brass lighting, Belgian linen textiles, and carry goods.",
};

function CatalogLoadingFallback() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b pb-8">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-72" />
      </div>
      <div className="grid gap-8 lg:grid-cols-12">
        <Skeleton className="hidden h-96 rounded-xl lg:col-span-3 lg:block" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-9 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<CatalogLoadingFallback />}>
      <ProductCatalogClient />
    </Suspense>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  fetchStorefrontProductBySlug,
  fetchStorefrontRelatedProducts,
} from "@/lib/storefront-server";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/common/section-header";
import { ProductCard } from "@/components/products/product-card";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductPurchasePanel } from "@/components/products/product-purchase-panel";
import { ProductReviewsSection } from "@/components/products/product-reviews-section";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchStorefrontProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const product = await fetchStorefrontProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await fetchStorefrontRelatedProducts(product.id, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery productName={product.name} images={product.images} />
        </div>
        <div className="lg:col-span-6">
          <ProductPurchasePanel product={product} />
        </div>
      </div>

      <ProductReviewsSection
        productId={product.id}
        productSlug={product.slug}
        averageRating={product.rating}
        reviewCount={product.reviewCount}
      />

      {relatedProducts.length > 0 ? (
        <section className="space-y-8 border-t pt-12">
          <SectionHeader
            eyebrow="Complementary Objects"
            title="Related Products"
            description="Related picks from GoodsNeverDeliver."
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-[540px] w-full rounded-2xl" />
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

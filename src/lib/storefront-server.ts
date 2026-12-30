import { getServerEnv } from "./env";
import {
  mapBackendCategory,
  mapBackendProduct,
  type BackendCategory,
  type BackendPaginationMeta,
  type BackendProductView,
} from "./backend-mappers";
import type { Category, Collection, PaginatedResponse, Product, ProductQueryParams } from "@/types";

function mapSortToBackend(sort?: ProductQueryParams["sort"]): string {
  switch (sort) {
    case "price-asc":
      return "price_asc";
    case "price-desc":
      return "price_desc";
    case "best-selling":
      return "popularity";
    case "rating-desc":
      return "rating";
    case "newest":
    case "featured":
    default:
      return "newest";
  }
}

async function fetchPublicJson<T>(path: string): Promise<T | null> {
  const { backendUrl } = getServerEnv();
  try {
    const res = await fetch(`${backendUrl}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[storefront] Failed to fetch ${path}:`, err);
    return null;
  }
}

export async function fetchStorefrontCategories(): Promise<Category[]> {
  const payload = await fetchPublicJson<{ data?: BackendCategory[] }>(
    "/api/v1/categories"
  );
  return (payload?.data ?? []).map(mapBackendCategory);
}

export async function fetchStorefrontProducts(
  params: ProductQueryParams = {}
): Promise<PaginatedResponse<Product>> {
  const sp = new URLSearchParams();
  if (params.search) sp.set("q", params.search);
  if (params.category) sp.set("category", params.category);
  if (params.brand) sp.set("brand", params.brand);
  if (params.seller) sp.set("seller", params.seller);
  if (params.featured || params.collection === "featured" || params.sort === "featured") {
    if (params.collection === "featured" || params.featured) {
      sp.set("featured", "true");
    }
  }
  if (params.minPrice !== undefined) sp.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) sp.set("maxPrice", String(params.maxPrice));
  if (params.minRating !== undefined) sp.set("minRating", String(params.minRating));
  if (params.inStockOnly) sp.set("inStock", "true");

  const effectiveSort =
    params.collection === "top-rated"
      ? "rating-desc"
      : params.collection === "new-arrivals"
        ? "newest"
        : params.sort;
  sp.set("sort", mapSortToBackend(effectiveSort));
  sp.set("page", String(params.page ?? 1));
  sp.set("limit", String(params.pageSize ?? 12));

  const payload = await fetchPublicJson<{
    data?: BackendProductView[];
    meta?: BackendPaginationMeta;
  }>(`/api/v1/products?${sp.toString()}`);

  const items = (payload?.data ?? []).map(mapBackendProduct);
  const meta = payload?.meta;
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? (params.page ?? 1),
    pageSize: meta?.limit ?? (params.pageSize ?? 12),
    totalPages: meta?.totalPages ?? 1,
  };
}

export async function fetchStorefrontProductBySlug(
  slug: string
): Promise<Product | null> {
  const payload = await fetchPublicJson<{ data?: BackendProductView }>(
    `/api/v1/products/slug/${encodeURIComponent(slug)}`
  );
  return payload?.data ? mapBackendProduct(payload.data) : null;
}

export async function fetchStorefrontRelatedProducts(
  productId: string,
  limit = 4
): Promise<Product[]> {
  const payload = await fetchPublicJson<{ data?: BackendProductView[] }>(
    `/api/v1/products/${encodeURIComponent(productId)}/related?limit=${limit}`
  );
  return (payload?.data ?? []).slice(0, limit).map(mapBackendProduct);
}

/**
 * Derives curated storefront collection cards directly from live AWS PostgreSQL products.
 */
export async function fetchStorefrontCollections(): Promise<Collection[]> {
  const [featured, topRated, newest] = await Promise.all([
    fetchStorefrontProducts({ featured: true, pageSize: 1 }),
    fetchStorefrontProducts({ sort: "rating-desc", pageSize: 1 }),
    fetchStorefrontProducts({ sort: "newest", pageSize: 1 }),
  ]);

  return [
    {
      id: "col-featured",
      slug: "featured",
      title: "Featured Picks",
      subtitle: "Handpicked standout gear currently highlighted in our AWS catalog.",
      image: featured.items[0]?.images[0] ?? "/images/hero-marketplace.jpg",
      ctaLabel: "Shop featured",
    },
    {
      id: "col-top-rated",
      slug: "top-rated",
      title: "Top Rated",
      subtitle: "Highest-reviewed essentials validated by verified customer ratings.",
      image: topRated.items[0]?.images[0] ?? "/images/hero-marketplace.jpg",
      ctaLabel: "Browse top rated",
    },
    {
      id: "col-new-arrivals",
      slug: "new-arrivals",
      title: "New Arrivals",
      subtitle: "Latest releases added directly to GoodsNeverDeliver inventory.",
      image: newest.items[0]?.images[0] ?? "/images/hero-marketplace.jpg",
      ctaLabel: "Explore latest",
    },
  ];
}

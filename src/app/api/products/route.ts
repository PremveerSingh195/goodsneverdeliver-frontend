import { NextRequest, NextResponse } from "next/server";
import { fetchStorefrontProducts } from "@/lib/storefront-server";
import type { ProductSortOption } from "@/types";

const VALID_SORTS: readonly ProductSortOption[] = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "rating-desc",
  "best-selling",
];

function parseOptionalNumber(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const rawSort = sp.get("sort");
  const sort = VALID_SORTS.includes(rawSort as ProductSortOption)
    ? (rawSort as ProductSortOption)
    : "newest";

  const result = await fetchStorefrontProducts({
    search: sp.get("search") ?? sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    brand: sp.get("brand") ?? undefined,
    seller: sp.get("seller") ?? undefined,
    collection: sp.get("collection") ?? undefined,
    featured: sp.get("featured") === "true" ? true : undefined,
    minPrice: parseOptionalNumber(sp.get("minPrice")),
    maxPrice: parseOptionalNumber(sp.get("maxPrice")),
    minRating: parseOptionalNumber(sp.get("minRating")),
    inStockOnly: sp.get("inStockOnly") === "true" || sp.get("inStock") === "true",
    sort,
    page: parseOptionalNumber(sp.get("page")) ?? 1,
    pageSize: parseOptionalNumber(sp.get("pageSize")) ?? 12,
  });

  return NextResponse.json(result);
}

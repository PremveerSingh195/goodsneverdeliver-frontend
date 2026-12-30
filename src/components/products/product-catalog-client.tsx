"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useGetCategoriesQuery } from "@/services/api/categoriesApi";
import { useGetProductsQuery } from "@/services/api/productsApi";
import type { ProductSortOption } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { EmptyState } from "@/components/common/empty-state";
import {
  CatalogFilters,
  type CatalogFilterValues,
} from "./catalog-filters";
import { ProductCard } from "./product-card";
import { ProductCardSkeleton } from "./product-card-skeleton";

const SORT_OPTIONS: readonly { value: ProductSortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "best-selling", label: "Best Selling" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Highest Rated" },
];

const PAGE_SIZE = 8;

function parseNumberParam(value: string | null): number | undefined {
  if (!value) return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

/**
 * Interactive catalog workspace backed by RTK Query and synchronized with URL search params.
 */
export function ProductCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? undefined;
  const seller = searchParams.get("seller") ?? undefined;
  const collection = searchParams.get("collection") ?? undefined;
  const minPrice = parseNumberParam(searchParams.get("minPrice"));
  const maxPrice = parseNumberParam(searchParams.get("maxPrice"));
  const minRating = parseNumberParam(searchParams.get("minRating"));
  const inStockOnly = searchParams.get("inStockOnly") === "true";
  const sort =
    (searchParams.get("sort") as ProductSortOption | null) ?? "featured";
  const page = Math.max(1, parseNumberParam(searchParams.get("page")) ?? 1);

  const [searchInput, setSearchInput] = useState(search);

  const { data: categories = [] } = useGetCategoriesQuery();
  const {
    data: productPage,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery({
    search: search || undefined,
    category,
    seller,
    collection,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sort,
    page,
    pageSize: PAGE_SIZE,
  });

  function updateQueryParams(
    updates: Record<string, string | number | boolean | undefined>,
    resetPage = true
  ) {
    const next = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === "" || val === false) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });

    if (resetPage && !("page" in updates)) {
      next.delete("page");
    }

    const qs = next.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  }

  function handleFilterChange(patch: Partial<CatalogFilterValues>) {
    updateQueryParams(patch);
  }

  function handleResetAll() {
    setSearchInput("");
    router.replace("/products", { scroll: false });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateQueryParams({ search: searchInput.trim() || undefined });
  }

  const filterValues: CatalogFilterValues = {
    category,
    collection,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
  };

  const activeCategoryName = categories.find(
    (item) => item.slug === category
  )?.name;

  const activeSellerStoreName = seller
    ? productPage?.items.find((p) => p.seller?.storeSlug === seller)?.seller
        ?.storeName ?? seller
    : undefined;

  const totalCount = productPage?.total ?? 0;
  const totalPages = productPage?.totalPages ?? 1;
  const items = productPage?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col gap-6 border-b pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
            Catalog
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {activeSellerStoreName ?? activeCategoryName ?? "All Products"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Loading catalog..."
              : `Showing ${items.length} of ${totalCount} products`}
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-md items-center gap-2"
          role="search"
          aria-label="Filter catalog by keyword"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products, materials..."
              className="pl-9 pr-8"
              aria-label="Search catalog"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateQueryParams({ search: undefined });
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search query"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </div>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader className="border-b pb-4">
                <SheetTitle>Catalog Filters</SheetTitle>
              </SheetHeader>
              <div className="py-5">
                <CatalogFilters
                  categories={categories}
                  values={filterValues}
                  onChange={handleFilterChange}
                  onReset={handleResetAll}
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Active filter pills */}
          {search ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>Search: &ldquo;{search}&rdquo;</span>
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateQueryParams({ search: undefined });
                }}
                aria-label="Remove search filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {category ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>{activeCategoryName ?? category}</span>
              <button
                type="button"
                onClick={() => updateQueryParams({ category: undefined })}
                aria-label="Remove category filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {seller ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>Seller: {activeSellerStoreName}</span>
              <button
                type="button"
                onClick={() => updateQueryParams({ seller: undefined })}
                aria-label="Remove seller filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {collection ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>Collection: {collection}</span>
              <button
                type="button"
                onClick={() => updateQueryParams({ collection: undefined })}
                aria-label="Remove collection filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {minPrice !== undefined || maxPrice !== undefined ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>
                Price: ₹{minPrice ?? 0} – {maxPrice ? `₹${maxPrice}` : "Any"}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateQueryParams({ minPrice: undefined, maxPrice: undefined })
                }
                aria-label="Remove price filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {minRating !== undefined ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>{minRating}+ Stars</span>
              <button
                type="button"
                onClick={() => updateQueryParams({ minRating: undefined })}
                aria-label="Remove rating filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {inStockOnly ? (
            <Badge variant="secondary" className="gap-1.5 py-1 pl-2.5 pr-1.5">
              <span>In stock only</span>
              <button
                type="button"
                onClick={() => updateQueryParams({ inStockOnly: false })}
                aria-label="Remove availability filter"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            Sort by
          </span>
          <Select
            value={sort}
            onValueChange={(nextSort) =>
              updateQueryParams({ sort: nextSort })
            }
          >
            <SelectTrigger className="w-48" aria-label="Sort products">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Sidebar + Grid Layout */}
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-xl border border-border/70 bg-card p-5">
            <CatalogFilters
              categories={categories}
              values={filterValues}
              onChange={handleFilterChange}
              onReset={handleResetAll}
            />
          </div>
        </aside>

        <div className="space-y-8 lg:col-span-9">
          {isError ? (
            <EmptyState
              icon={PackageSearch}
              title="Unable to load products"
              description="There was a problem loading the catalog. Please retry."
              actionLabel="Retry"
              onAction={() => void refetch()}
            />
          ) : isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching objects found"
              description="Try loosening your price range, rating, or search keywords to explore more pieces."
              actionLabel="Clear All Filters"
              onAction={handleResetAll}
            />
          ) : (
            <div
              className={
                isFetching
                  ? "grid grid-cols-1 gap-6 opacity-70 transition-opacity sm:grid-cols-2 xl:grid-cols-3"
                  : "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
              }
            >
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <nav
              className="flex items-center justify-between border-t pt-6"
              aria-label="Catalog pagination"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateQueryParams({ page: page - 1 }, false)}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </Button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNum = index + 1;
                  return (
                    <Button
                      key={pageNum}
                      type="button"
                      size="sm"
                      variant={page === pageNum ? "default" : "ghost"}
                      onClick={() =>
                        updateQueryParams({ page: pageNum }, false)
                      }
                      aria-current={page === pageNum ? "page" : undefined}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => updateQueryParams({ page: page + 1 }, false)}
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}

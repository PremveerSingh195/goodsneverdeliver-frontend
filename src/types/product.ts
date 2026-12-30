/**
 * Distinguishes physical shipped goods from instant-delivery digital goods.
 */
export type ProductType = "physical" | "digital";

/**
 * Selectable product variant backed by PostgreSQL `product_variants`.
 */
export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  color?: string;
  size?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  isActive: boolean;
}

/**
 * Key-value technical specification displayed on product detail pages.
 */
export interface ProductSpecification {
  label: string;
  value: string;
}

/**
 * Verified or customer-submitted product review backed by PostgreSQL `product_reviews`.
 */
export interface ProductReview {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  authorImage?: string | null;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

/**
 * Core storefront product entity mapped from backend Prisma `ProductView`.
 */
export interface Product {
  id: string;
  slug: string;
  name: string;
  sku: string;
  productType: ProductType;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categorySlug: string;
  categoryName: string;
  brandName?: string;
  brandSlug?: string;
  seller?: {
    id: string;
    sellerCode: string;
    storeName: string;
    storeSlug: string;
    logoUrl?: string | null;
  };
  images: string[];
  rating: number;
  reviewCount: number;
  soldCount: number;
  inStock: boolean;
  stockCount: number;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  sizes?: string[];
  colors?: Array<{ name: string; hex: string }>;
  variants: ProductVariant[];
  specifications: ProductSpecification[];
}

/**
 * Supported sort keys for catalog queries.
 */
export type ProductSortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating-desc"
  | "best-selling";

/**
 * Query parameters for listing and filtering products.
 */
export interface ProductQueryParams {
  search?: string;
  category?: string;
  brand?: string;
  seller?: string;
  collection?: string;
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

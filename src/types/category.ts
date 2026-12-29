/**
 * Storefront product category.
 */
export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  productCount: number;
  featured?: boolean;
}

/**
 * Curated seasonal or editorial collection.
 */
export interface Collection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
}

import type {
  Address,
  CartView,
  Category,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  ProductVariant,
  ShippingMethod,
  WishlistItem,
} from "@/types";

const DEFAULT_PRODUCT_IMAGE = "/images/products/ceramic-pour-over.jpg";
const DEFAULT_CATEGORY_IMAGE = "/images/hero-marketplace.jpg";

const COLOR_HEX_MAP: Record<string, string> = {
  black: "#18181B",
  silver: "#CBD5E1",
  navy: "#1E3A8A",
  white: "#F8FAFC",
  gray: "#6B7280",
  grey: "#6B7280",
  blue: "#2563EB",
  red: "#DC2626",
  green: "#16A34A",
  brown: "#78350F",
  gold: "#CA8A04",
  sand: "#D6C5B3",
};

export interface BackendPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BackendProductVariant {
  id: string;
  sku: string;
  name: string;
  color: string | null;
  size: string | null;
  price: number;
  compareAtPrice: number | null;
  availableQuantity: number;
  isActive: boolean;
}

export interface BackendProductView {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  category: { id: string; name: string; slug: string };
  brand: { id: string; name: string; slug: string } | null;
  seller?: {
    id: string;
    sellerCode: string;
    storeName: string;
    storeSlug: string;
    logoUrl: string | null;
  } | null;
  status: string;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  soldCount: number;
  images: Array<{
    id: string;
    url: string;
    optimizedUrl: string;
    altText: string | null;
    isPrimary: boolean;
  }>;
  variants: BackendProductVariant[];
  attributes: Array<{ id: string; name: string; value: string }>;
}

export interface BackendCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  isActive: boolean;
  productCount: number;
}

export interface BackendReview {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  comment: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    image: string | null;
  };
}

export interface BackendAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface BackendOrderView {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  shippingMethodName: string;
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  couponCode: string | null;
  notes: string | null;
  trackingNumber: string | null;
  carrier: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    variantId: string | null;
    productName: string;
    variantName: string | null;
    sku: string;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
    imageUrl: string | null;
  }>;
  addresses: Array<{
    id: string;
    type: string;
    fullName: string;
    phone: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }>;
}

export function mapBackendProduct(raw: BackendProductView): Product {
  const activeVariants = (raw.variants ?? []).filter((v) => v.isActive);
  const mappedVariants: ProductVariant[] = activeVariants.map((v) => ({
    id: v.id,
    name: v.name,
    sku: v.sku,
    color: v.color ?? undefined,
    size: v.size ?? undefined,
    price: v.price,
    compareAtPrice: v.compareAtPrice ?? undefined,
    stock: v.availableQuantity,
    isActive: v.isActive,
  }));

  const uniqueColorNames = Array.from(
    new Set(
      activeVariants
        .map((v) => v.color?.trim())
        .filter((val): val is string => Boolean(val))
    )
  );
  const colors = uniqueColorNames.map((name) => ({
    name,
    hex: COLOR_HEX_MAP[name.toLowerCase()] ?? "#52525B",
  }));

  const sizes = Array.from(
    new Set(
      activeVariants
        .map((v) => v.size?.trim())
        .filter((val): val is string => Boolean(val))
    )
  );

  const totalVariantStock = activeVariants.reduce(
    (sum, v) => sum + Math.max(0, v.availableQuantity),
    0
  );
  const stockCount =
    activeVariants.length > 0
      ? totalVariantStock
      : Math.max(0, raw.availableQuantity);

  const images =
    raw.images && raw.images.length > 0
      ? raw.images.map((img) => img.optimizedUrl || img.url).filter(Boolean)
      : [DEFAULT_PRODUCT_IMAGE];

  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    sku: raw.sku,
    productType: "physical",
    shortDescription: raw.shortDescription ?? raw.description.slice(0, 120),
    description: raw.description,
    price: raw.price,
    compareAtPrice: raw.compareAtPrice ?? undefined,
    categorySlug: raw.category.slug,
    categoryName: raw.category.name,
    brandName: raw.brand?.name ?? undefined,
    brandSlug: raw.brand?.slug ?? undefined,
    seller: raw.seller
      ? {
          id: raw.seller.id,
          sellerCode: raw.seller.sellerCode,
          storeName: raw.seller.storeName,
          storeSlug: raw.seller.storeSlug,
          logoUrl: raw.seller.logoUrl,
        }
      : undefined,
    images: images.length > 0 ? images : [DEFAULT_PRODUCT_IMAGE],
    rating: raw.averageRating ?? 0,
    reviewCount: raw.reviewCount ?? 0,
    soldCount: raw.soldCount ?? 0,
    inStock: stockCount > 0,
    stockCount,
    isBestSeller: raw.soldCount >= 5,
    isFeatured: raw.isFeatured,
    sizes: sizes.length > 0 ? sizes : undefined,
    colors: colors.length > 0 ? colors : undefined,
    variants: mappedVariants,
    specifications: (raw.attributes ?? []).map((attr) => ({
      label: attr.name,
      value: attr.value,
    })),
  };
}

export function mapBackendCategory(raw: BackendCategory): Category {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    description:
      raw.description ?? `Explore ${raw.name} products at GoodsNeverDeliver.`,
    image: raw.imageUrl || DEFAULT_CATEGORY_IMAGE,
    productCount: raw.productCount ?? 0,
    featured: !raw.parentId,
  };
}

export function mapBackendReview(raw: BackendReview): ProductReview {
  return {
    id: raw.id,
    productId: raw.productId,
    userId: raw.userId,
    authorName: raw.user?.name ?? "Customer",
    authorImage: raw.user?.image ?? null,
    rating: raw.rating,
    title: raw.title ?? "",
    comment: raw.comment ?? "",
    createdAt: raw.createdAt,
    verifiedPurchase: raw.isVerifiedPurchase,
  };
}

export function mapBackendAddress(raw: BackendAddress): Address {
  return {
    id: raw.id,
    label: raw.label,
    fullName: raw.fullName,
    phone: raw.phone,
    line1: raw.line1,
    line2: raw.line2 ?? undefined,
    city: raw.city,
    state: raw.state,
    postalCode: raw.postalCode,
    country: raw.country,
    isDefault: raw.isDefault,
  };
}

export function mapBackendOrder(raw: BackendOrderView): Order {
  const shippingAddr =
    raw.addresses.find((a) => a.type === "SHIPPING") ?? raw.addresses[0];

  const mappedStatus = raw.status.toLowerCase() as OrderStatus;

  return {
    id: raw.id,
    orderNumber: raw.orderNumber,
    createdAt: raw.createdAt,
    status: mappedStatus,
    paymentStatus: raw.paymentStatus,
    shippingMethodName: raw.shippingMethodName,
    subtotal: raw.subtotalAmount,
    discount: raw.discountAmount,
    shippingCost: raw.shippingAmount,
    tax: raw.taxAmount,
    total: raw.totalAmount,
    currency: raw.currency,
    trackingNumber: raw.trackingNumber ?? undefined,
    carrier: raw.carrier ?? undefined,
    couponCode: raw.couponCode ?? undefined,
    notes: raw.notes ?? undefined,
    shippingAddress: shippingAddr
      ? {
          id: shippingAddr.id,
          label: "Shipping",
          fullName: shippingAddr.fullName,
          phone: shippingAddr.phone,
          line1: shippingAddr.line1,
          line2: shippingAddr.line2 ?? undefined,
          city: shippingAddr.city,
          state: shippingAddr.state,
          postalCode: shippingAddr.postalCode,
          country: shippingAddr.country,
          isDefault: false,
        }
      : {
          id: "",
          label: "Shipping",
          fullName: "",
          phone: "",
          line1: "",
          city: "",
          state: "",
          postalCode: "",
          country: "IN",
          isDefault: false,
        },
    items: raw.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      name: item.productName,
      variantName: item.variantName,
      sku: item.sku,
      image: item.imageUrl || DEFAULT_PRODUCT_IMAGE,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      totalPrice: item.totalPrice,
    })),
  };
}

export function mapBackendCart(raw: CartView): CartView {
  return {
    ...raw,
    items: (raw.items ?? []).map((item) => ({
      ...item,
      imageUrl: item.imageUrl || DEFAULT_PRODUCT_IMAGE,
    })),
  };
}

export function mapBackendWishlistItem(raw: WishlistItem): WishlistItem {
  return {
    ...raw,
    imageUrl: raw.imageUrl || DEFAULT_PRODUCT_IMAGE,
  };
}

export function mapBackendShippingMethod(raw: ShippingMethod): ShippingMethod {
  return raw;
}

/**
 * Individual line item returned by backend PostgreSQL `carts` / `cart_items`.
 */
export interface CartItem {
  id: string;
  productId: string;
  variantId: string | null;
  productName: string;
  productSlug: string;
  variantName: string | null;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
  isAvailable: boolean;
  imageUrl: string | null;
}

/**
 * Applied promotional coupon summary computed server-side by PostgreSQL backend.
 */
export interface AppliedCoupon {
  code: string;
  discountAmount: number;
}

/**
 * Selected shipping method summary attached to the backend cart.
 */
export interface CartShippingMethod {
  id: string;
  name: string;
  code: string;
  price: number;
}

/**
 * Complete server-authoritative cart snapshot from `/api/v1/cart`.
 */
export interface CartView {
  id: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  currency: string;
  appliedCoupon: AppliedCoupon | null;
  couponWarning: string | null;
  selectedShippingMethod: CartShippingMethod | null;
}

/**
 * Wishlist item returned by backend PostgreSQL `/api/v1/wishlist`.
 */
export interface WishlistItem {
  id: string;
  productId: string;
  variantId: string | null;
  productName: string;
  productSlug: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  inStock: boolean;
  addedAt: string;
}

/**
 * Minimal UI-only Redux cart drawer state.
 */
export interface CartUiState {
  isDrawerOpen: boolean;
}

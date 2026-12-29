/**
 * Centralized storefront, authentication, and customer account route paths.
 */
export const ROUTES = {
  home: "/",
  products: "/products",
  productDetail: (slug: string) => `/products/${slug}`,
  categories: "/categories",
  categoryDetail: (slug: string) => `/products?category=${encodeURIComponent(slug)}`,
  cart: "/cart",
  checkout: "/checkout",
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  account: "/account",
  accountOrders: "/account/orders",
  accountOrderDetail: (id: string) => `/account/orders/${id}`,
  accountWishlist: "/account/wishlist",
  accountAddresses: "/account/addresses",
} as const;

/**
 * Route prefixes guarded by session checks.
 */
export const PROTECTED_ROUTE_PREFIXES = ["/account", "/checkout"] as const;

/**
 * Authentication entry routes from which already-authenticated users are redirected away.
 */
export const GUEST_ONLY_ROUTES = [ROUTES.login, ROUTES.register] as const;

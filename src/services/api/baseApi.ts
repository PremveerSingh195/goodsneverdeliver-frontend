import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { publicEnv } from "@/lib/env";

/**
 * Shared RTK Query API slice for all PostgreSQL-backed storefront and customer data.
 * Domain endpoints are code-split via `injectEndpoints` in sibling modules.
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: publicEnv.apiBaseUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("Accept", "application/json");
      return headers;
    },
  }),
  tagTypes: [
    "Products",
    "Product",
    "Categories",
    "Reviews",
    "Cart",
    "Wishlist",
    "Shipping",
    "Orders",
    "Order",
    "UserProfile",
    "Addresses",
  ],
  endpoints: () => ({}),
});

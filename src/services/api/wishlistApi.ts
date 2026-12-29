import { baseApi } from "./baseApi";
import type { ApiMessageResponse, WishlistItem } from "@/types";

export interface AddWishlistPayload {
  productId: string;
  variantId?: string;
}

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query<WishlistItem[], void>({
      query: () => "/wishlist",
      providesTags: [{ type: "Wishlist", id: "LIST" }],
    }),

    addWishlistItem: builder.mutation<WishlistItem[], AddWishlistPayload>({
      query: (body) => ({
        url: "/wishlist/items",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Wishlist", id: "LIST" }],
    }),

    removeWishlistItem: builder.mutation<WishlistItem[], string>({
      query: (productId) => ({
        url: `/wishlist/items/${encodeURIComponent(productId)}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Wishlist", id: "LIST" }],
    }),

    clearWishlist: builder.mutation<ApiMessageResponse, void>({
      query: () => ({
        url: "/wishlist",
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Wishlist", id: "LIST" }],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useAddWishlistItemMutation,
  useRemoveWishlistItemMutation,
  useClearWishlistMutation,
} = wishlistApi;

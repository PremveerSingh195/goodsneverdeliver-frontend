import { baseApi } from "./baseApi";
import type { CartView } from "@/types";

export interface AddToCartPayload {
  productId: string;
  variantId?: string;
  quantity?: number;
}

export interface UpdateCartItemPayload {
  itemId: string;
  quantity: number;
}

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<CartView, void>({
      query: () => "/cart",
      providesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    addCartItem: builder.mutation<CartView, AddToCartPayload>({
      query: (body) => ({
        url: "/cart/items",
        method: "POST",
        body: {
          productId: body.productId,
          variantId: body.variantId,
          quantity: body.quantity ?? 1,
        },
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    updateCartItem: builder.mutation<CartView, UpdateCartItemPayload>({
      query: ({ itemId, quantity }) => ({
        url: `/cart/items/${encodeURIComponent(itemId)}`,
        method: "PATCH",
        body: { quantity },
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    removeCartItem: builder.mutation<CartView, string>({
      query: (itemId) => ({
        url: `/cart/items/${encodeURIComponent(itemId)}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    clearCart: builder.mutation<CartView, void>({
      query: () => ({
        url: "/cart",
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    applyCartCoupon: builder.mutation<CartView, { code: string }>({
      query: (body) => ({
        url: "/cart/coupon",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    removeCartCoupon: builder.mutation<CartView, void>({
      query: () => ({
        url: "/cart/coupon",
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    selectCartShippingMethod: builder.mutation<
      CartView,
      { shippingMethodId: string }
    >({
      query: (body) => ({
        url: "/cart/shipping-method",
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),

    mergeGuestCart: builder.mutation<CartView, void>({
      query: () => ({
        url: "/cart/merge",
        method: "POST",
        body: {},
      }),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useApplyCartCouponMutation,
  useRemoveCartCouponMutation,
  useSelectCartShippingMethodMutation,
  useMergeGuestCartMutation,
} = cartApi;

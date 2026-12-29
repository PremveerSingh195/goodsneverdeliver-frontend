import { baseApi } from "./baseApi";
import type { CreateOrderInput, Order, ShippingMethod } from "@/types";

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShippingMethods: builder.query<ShippingMethod[], void>({
      query: () => "/shipping/methods",
      providesTags: [{ type: "Shipping", id: "LIST" }],
    }),

    getOrders: builder.query<Order[], void>({
      query: () => "/orders",
      providesTags: (result) =>
        result
          ? [
              ...result.map((order) => ({
                type: "Order" as const,
                id: order.id,
              })),
              { type: "Orders", id: "LIST" },
            ]
          : [{ type: "Orders", id: "LIST" }],
    }),

    getOrderById: builder.query<Order, string>({
      query: (orderId) => `/orders/${encodeURIComponent(orderId)}`,
      providesTags: (_result, _error, orderId) => [
        { type: "Order", id: orderId },
      ],
    }),

    createOrder: builder.mutation<Order, CreateOrderInput>({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        headers: {
          "Idempotency-Key": crypto.randomUUID(),
        },
        body,
      }),
      invalidatesTags: [
        { type: "Orders", id: "LIST" },
        { type: "Cart", id: "CURRENT" },
      ],
    }),
  }),
});

export const {
  useGetShippingMethodsQuery,
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
} = ordersApi;

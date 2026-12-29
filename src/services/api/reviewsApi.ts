import { baseApi } from "./baseApi";
import type { ProductReview } from "@/types";

export interface CreateReviewInput {
  productId: string;
  productSlug: string;
  rating: number;
  title: string;
  comment: string;
}

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductReviews: builder.query<ProductReview[], string>({
      query: (slug) => `/products/${encodeURIComponent(slug)}/reviews`,
      providesTags: (_result, _error, slug) => [{ type: "Reviews", id: slug }],
    }),

    createProductReview: builder.mutation<ProductReview, CreateReviewInput>({
      query: ({ productSlug, ...body }) => ({
        url: `/products/${encodeURIComponent(productSlug)}/reviews`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { productSlug }) => [
        { type: "Reviews", id: productSlug },
        { type: "Product", id: productSlug },
      ],
    }),
  }),
});

export const { useGetProductReviewsQuery, useCreateProductReviewMutation } =
  reviewsApi;

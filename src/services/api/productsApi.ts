import { baseApi } from "./baseApi";
import type { PaginatedResponse, Product, ProductQueryParams } from "@/types";

function buildProductQueryString(params: ProductQueryParams | void): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== false) {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<
      PaginatedResponse<Product>,
      ProductQueryParams | void
    >({
      query: (params) => `/products${buildProductQueryString(params)}`,
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((product) => ({
                type: "Product" as const,
                id: product.slug,
              })),
              { type: "Products", id: "LIST" },
            ]
          : [{ type: "Products", id: "LIST" }],
    }),

    getProductBySlug: builder.query<Product, string>({
      query: (slug) => `/products/${encodeURIComponent(slug)}`,
      providesTags: (_result, _error, slug) => [{ type: "Product", id: slug }],
    }),

    getRelatedProducts: builder.query<Product[], string>({
      query: (slug) => `/products/${encodeURIComponent(slug)}/related`,
      providesTags: (_result, _error, slug) => [
        { type: "Products", id: `RELATED_${slug}` },
      ],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductBySlugQuery,
  useGetRelatedProductsQuery,
} = productsApi;

import { baseApi } from "./baseApi";
import type { Category, Collection } from "@/types";

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => "/categories",
      providesTags: [{ type: "Categories", id: "LIST" }],
    }),

    getCollections: builder.query<Collection[], void>({
      query: () => "/collections",
      providesTags: [{ type: "Categories", id: "COLLECTIONS" }],
    }),
  }),
});

export const { useGetCategoriesQuery, useGetCollectionsQuery } = categoriesApi;

import { baseApi } from "./baseApi";
import type {
  Address,
  ApiMessageResponse,
  UpdateProfileInput,
  UserProfile,
} from "@/types";

export type CreateAddressInput = Omit<Address, "id">;
export type UpdateAddressInput = Address;

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<UserProfile, void>({
      query: () => "/account/profile",
      providesTags: [{ type: "UserProfile", id: "CURRENT" }],
    }),

    updateProfile: builder.mutation<UserProfile, UpdateProfileInput>({
      query: (body) => ({
        url: "/account/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "UserProfile", id: "CURRENT" }],
    }),

    getAddresses: builder.query<Address[], void>({
      query: () => "/account/addresses",
      providesTags: [{ type: "Addresses", id: "LIST" }],
    }),

    createAddress: builder.mutation<Address, CreateAddressInput>({
      query: (body) => ({
        url: "/account/addresses",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Addresses", id: "LIST" }],
    }),

    updateAddress: builder.mutation<Address, UpdateAddressInput>({
      query: ({ id, ...body }) => ({
        url: `/account/addresses/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Addresses", id: "LIST" }],
    }),

    deleteAddress: builder.mutation<ApiMessageResponse, string>({
      query: (id) => ({
        url: `/account/addresses/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Addresses", id: "LIST" }],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
} = userApi;

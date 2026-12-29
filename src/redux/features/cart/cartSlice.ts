import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartUiState } from "@/types";
import type { RootState } from "@/redux/store";

const initialState: CartUiState = {
  isDrawerOpen: false,
};

/**
 * UI-only Redux slice controlling the slide-over cart drawer.
 * All cart line items, coupons, and totals live in AWS PostgreSQL via RTK Query (`cartApi`).
 */
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCartDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isDrawerOpen = action.payload;
    },
  },
});

export const { setCartDrawerOpen } = cartSlice.actions;

export const selectCartIsDrawerOpen = (state: RootState) =>
  state.cart.isDrawerOpen;

export default cartSlice.reducer;

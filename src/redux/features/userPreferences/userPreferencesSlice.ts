import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { STORE_CONFIG } from "@/constants";
import type { CurrencyCode, UserPreferencesState } from "@/types";
import type { RootState } from "@/redux/store";

const initialState: UserPreferencesState = {
  currency: STORE_CONFIG.baseCurrency,
  announcementDismissed: false,
  recentlyViewedProductIds: [],
};

/**
 * Non-sensitive UI preferences slice. Never store tokens, passwords, or secrets here.
 */
const userPreferencesSlice = createSlice({
  name: "userPreferences",
  initialState,
  reducers: {
    hydratePreferences: (
      state,
      action: PayloadAction<Partial<UserPreferencesState>>
    ) => {
      if (action.payload.currency) {
        state.currency = action.payload.currency;
      }
      if (typeof action.payload.announcementDismissed === "boolean") {
        state.announcementDismissed = action.payload.announcementDismissed;
      }
      if (Array.isArray(action.payload.recentlyViewedProductIds)) {
        state.recentlyViewedProductIds =
          action.payload.recentlyViewedProductIds;
      }
    },
    setCurrency: (state, action: PayloadAction<CurrencyCode>) => {
      state.currency = action.payload;
    },
    dismissAnnouncement: (state) => {
      state.announcementDismissed = true;
    },
    recordRecentlyViewed: (state, action: PayloadAction<string>) => {
      const filtered = state.recentlyViewedProductIds.filter(
        (id) => id !== action.payload
      );
      state.recentlyViewedProductIds = [
        action.payload,
        ...filtered,
      ].slice(0, STORE_CONFIG.maxRecentlyViewed);
    },
  },
});

export const {
  hydratePreferences,
  setCurrency,
  dismissAnnouncement,
  recordRecentlyViewed,
} = userPreferencesSlice.actions;

export const selectCurrency = (state: RootState) =>
  state.userPreferences.currency;
export const selectAnnouncementDismissed = (state: RootState) =>
  state.userPreferences.announcementDismissed;
export const selectRecentlyViewedIds = (state: RootState) =>
  state.userPreferences.recentlyViewedProductIds;

export default userPreferencesSlice.reducer;

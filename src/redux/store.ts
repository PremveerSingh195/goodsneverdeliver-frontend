import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/services/api/baseApi";
import cartReducer from "./features/cart/cartSlice";
import userPreferencesReducer from "./features/userPreferences/userPreferencesSlice";

/**
 * Creates a fresh Redux store instance per client session / server render boundary.
 * All application entities live in AWS RDS PostgreSQL via RTK Query (`baseApi`).
 */
export function makeStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      cart: cartReducer,
      userPreferences: userPreferencesReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
    devTools: process.env.NODE_ENV !== "production",
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

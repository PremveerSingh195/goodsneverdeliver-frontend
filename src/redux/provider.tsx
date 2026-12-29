"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { setupListeners } from "@reduxjs/toolkit/query";
import { STORAGE_KEYS } from "@/constants";
import {
  loadPersistedPreferences,
  savePersistedPreferences,
} from "@/lib/storage";
import { hydratePreferences } from "./features/userPreferences/userPreferencesSlice";
import { makeStore, type AppStore } from "./store";

interface StoreProviderProps {
  children: ReactNode;
}

const ssrReadOnlyStore: AppStore | null =
  typeof window === "undefined" ? makeStore() : null;

if (ssrReadOnlyStore) {
  ssrReadOnlyStore.dispatch = (() => {
    throw new Error(
      "Redux dispatch must not be called during Server Side Rendering."
    );
  }) as AppStore["dispatch"];
}

/**
 * Client-side Redux & RTK Query provider.
 * Persists only non-sensitive UI preferences (currency, dismissed banner, recently viewed IDs);
 * cart, wishlist, products, reviews, addresses, orders, and auth all come from AWS PostgreSQL.
 */
export function StoreProvider({ children }: StoreProviderProps) {
  const [store] = useState<AppStore>(() =>
    typeof window === "undefined" && ssrReadOnlyStore
      ? ssrReadOnlyStore
      : makeStore()
  );

  useEffect(() => {
    const savedPrefs = loadPersistedPreferences();
    if (savedPrefs) {
      store.dispatch(hydratePreferences(savedPrefs));
    }

    let prevState = store.getState();

    const unsubscribeStore = store.subscribe(() => {
      const nextState = store.getState();
      if (nextState.userPreferences !== prevState.userPreferences) {
        savePersistedPreferences(nextState.userPreferences);
      }
      prevState = nextState;
    });

    function handleStorageSync(event: StorageEvent) {
      if (event.key === STORAGE_KEYS.preferences) {
        const nextPrefs = loadPersistedPreferences();
        if (nextPrefs) store.dispatch(hydratePreferences(nextPrefs));
      }
    }

    window.addEventListener("storage", handleStorageSync);
    const cleanupListeners = setupListeners(store.dispatch);

    return () => {
      unsubscribeStore();
      window.removeEventListener("storage", handleStorageSync);
      cleanupListeners();
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}

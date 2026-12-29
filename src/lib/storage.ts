import { z } from "zod";
import { STORAGE_KEYS } from "@/constants";
import type { UserPreferencesState } from "@/types";

const persistedPreferencesSchema = z.object({
  currency: z.enum(["INR", "USD", "EUR", "GBP"]),
  announcementDismissed: z.boolean(),
  recentlyViewedProductIds: z.array(z.string()),
});

export function loadPersistedPreferences(): UserPreferencesState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const result = persistedPreferencesSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function savePersistedPreferences(
  preferences: UserPreferencesState
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.preferences,
      JSON.stringify(preferences)
    );
  } catch {
    // Ignore storage quota or private-mode access errors cleanly
  }
}

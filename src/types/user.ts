import type { CurrencyCode } from "./common";

export type UserRole = "CUSTOMER" | "SELLER" | "ADMIN";

/**
 * Non-sensitive customer profile record retrieved from the user API.
 */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  createdAt: string;
}

/**
 * Input payload for updating non-sensitive customer profile fields.
 */
export interface UpdateProfileInput {
  name: string;
  phone?: string;
}

/**
 * Client-side UI and storefront preferences persisted in Redux.
 */
export interface UserPreferencesState {
  currency: CurrencyCode;
  announcementDismissed: boolean;
  recentlyViewedProductIds: string[];
}

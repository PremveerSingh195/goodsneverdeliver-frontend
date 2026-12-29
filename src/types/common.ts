/**
 * Supported currency codes for storefront display (INR is the backend base currency).
 */
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

/**
 * Standard paginated API response envelope.
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Standard API mutation or error message payload.
 */
export interface ApiMessageResponse {
  message: string;
  success: boolean;
}

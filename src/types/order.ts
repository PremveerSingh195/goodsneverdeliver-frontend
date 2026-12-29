/**
 * Saved shipping or billing address backed by PostgreSQL `user_addresses`.
 */
export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

/**
 * Active shipping method backed by PostgreSQL `shipping_methods`.
 */
export interface ShippingMethod {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  carrier?: string | null;
  price: number;
  freeShippingThreshold: number | null;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  isActive: boolean;
  sortOrder: number;
}

/**
 * Supported order fulfillment statuses.
 */
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

/**
 * Line item snapshot attached to a placed PostgreSQL order.
 */
export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string | null;
  name: string;
  variantName?: string | null;
  sku: string;
  image: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

/**
 * Placed customer order entity mapped from backend Prisma `OrderView`.
 */
export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: string;
  shippingMethodName: string;
  items: OrderItem[];
  shippingAddress: Address;
  subtotal: number;
  shippingCost: number;
  discount: number;
  tax: number;
  total: number;
  currency: string;
  trackingNumber?: string;
  carrier?: string;
  couponCode?: string;
  notes?: string;
}

/**
 * Payload required to submit a new order to the backend PostgreSQL API.
 */
export interface CreateOrderInput {
  shippingAddressId?: string;
  shippingAddress?: Omit<Address, "id" | "isDefault">;
  shippingMethodId?: string;
  couponCode?: string;
  notes?: string;
}

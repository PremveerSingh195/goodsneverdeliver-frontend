"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import type { AddressFormValues } from "@/schemas/address.schema";
import {
  useGetCartQuery,
  useSelectCartShippingMethodMutation,
} from "@/services/api/cartApi";
import {
  useCreateOrderMutation,
  useGetShippingMethodsQuery,
} from "@/services/api/ordersApi";
import {
  useCreateAddressMutation,
  useGetAddressesQuery,
} from "@/services/api/userApi";
import type { Address, Order } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CouponBox } from "@/components/cart/coupon-box";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";
import { AddressForm } from "@/components/forms/address-form";

type CheckoutStep = 1 | 2 | 3 | 4 | 5;

const STEPS = [
  { step: 1, label: "Shipping" },
  { step: 2, label: "Delivery" },
  { step: 3, label: "Payment" },
  { step: 4, label: "Review" },
  { step: 5, label: "Confirmed" },
] as const;

interface CheckoutClientProps {
  customerName: string;
}

export function CheckoutClient({ customerName }: CheckoutClientProps) {
  const router = useRouter();

  const { data: cart, isLoading: loadingCart } = useGetCartQuery();
  const { data: shippingMethods = [], isLoading: loadingShipping } =
    useGetShippingMethodsQuery();
  const { data: savedAddresses = [], isLoading: loadingAddresses } =
    useGetAddressesQuery();

  const [createAddress] = useCreateAddressMutation();
  const [selectShippingMethod, { isLoading: updatingShipping }] =
    useSelectCartShippingMethodMutation();
  const [createOrder, { isLoading: placingOrder }] = useCreateOrderMutation();

  const [step, setStep] = useState<CheckoutStep>(1);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [customShippingAddress, setCustomShippingAddress] = useState<
    Omit<Address, "id" | "isDefault"> | null
  >(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount ?? 0;
  const shippingCost = cart?.shipping ?? 0;
  const total = cart?.total ?? 0;

  const defaultSaved =
    savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null;
  const activeSavedAddress =
    savedAddresses.find((a) => a.id === selectedAddressId) ?? defaultSaved;

  const resolvedAddress: Omit<Address, "id" | "isDefault"> | null =
    customShippingAddress ??
    (activeSavedAddress
      ? {
          label: activeSavedAddress.label,
          fullName: activeSavedAddress.fullName,
          phone: activeSavedAddress.phone,
          line1: activeSavedAddress.line1,
          line2: activeSavedAddress.line2,
          city: activeSavedAddress.city,
          state: activeSavedAddress.state,
          postalCode: activeSavedAddress.postalCode,
          country: activeSavedAddress.country,
        }
      : null);

  const activeShippingMethodId =
    cart?.selectedShippingMethod?.id ?? shippingMethods[0]?.id ?? null;

  async function handleNewAddressSubmit(values: AddressFormValues) {
    try {
      const saved = await createAddress(values).unwrap();
      setSelectedAddressId(saved.id);
      setCustomShippingAddress(null);
      setShowNewAddressForm(false);
      toast.success("Shipping address saved to your account.");
      setStep(2);
    } catch (err) {
      const apiErr = err as { status?: number; data?: { error?: string } };
      if (apiErr?.status === 401) {
        router.push(`${ROUTES.login}?reason=expired&callbackUrl=/checkout`);
        return;
      }
      toast.error(apiErr?.data?.error ?? "Unable to save address.");
    }
  }

  async function handleSelectShipping(methodId: string) {
    try {
      await selectShippingMethod({ shippingMethodId: methodId }).unwrap();
    } catch (err) {
      const apiErr = err as { data?: { error?: string } };
      toast.error(apiErr?.data?.error ?? "Unable to select shipping method.");
    }
  }

  async function handlePlaceOrder() {
    if ((!activeSavedAddress && !customShippingAddress) || items.length === 0) {
      return;
    }

    try {
      const order = await createOrder({
        ...(customShippingAddress
          ? { shippingAddress: customShippingAddress }
          : { shippingAddressId: activeSavedAddress!.id }),
        shippingMethodId: activeShippingMethodId ?? undefined,
        couponCode: cart?.appliedCoupon?.code,
      }).unwrap();

      setConfirmedOrder(order);
      setStep(5);
      toast.success(`Order ${order.orderNumber} placed.`);
    } catch (err) {
      const apiErr = err as { status?: number; data?: { error?: string } };
      if (apiErr?.status === 401) {
        toast.error("Your session expired. Please sign in again.");
        router.push(`${ROUTES.login}?reason=expired&callbackUrl=/checkout`);
        return;
      }
      toast.error(
        apiErr?.data?.error ?? "Unable to submit your order. Please try again."
      );
    }
  }

  if (loadingCart) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-xl bg-muted/60" />
      </div>
    );
  }

  if (items.length === 0 && step !== 5) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Add products to your shopping bag before starting checkout."
          actionLabel="Explore Catalog"
          actionHref={ROUTES.products}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Stepper */}
      <div className="space-y-6 border-b pb-8">
        <div className="space-y-1">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
            Checkout
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {step === 5 ? "Order Confirmed" : "Complete Your Order"}
          </h1>
        </div>

        <ol className="grid grid-cols-5 gap-2" aria-label="Checkout progress">
          {STEPS.map((item) => {
            const completed = step > item.step || step === 5;
            const current = step === item.step;
            return (
              <li
                key={item.step}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium",
                  current
                    ? "border-foreground bg-foreground text-background"
                    : completed
                      ? "border-border bg-secondary text-foreground"
                      : "border-border/60 bg-background text-muted-foreground"
                )}
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px]">
                  {completed && !current ? (
                    <Check className="size-3" />
                  ) : (
                    item.step
                  )}
                </span>
                <span className="hidden truncate sm:inline">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step 5: Confirmation */}
      {step === 5 && confirmedOrder ? (
        <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border bg-card p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" />
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Thank you, {confirmedOrder.shippingAddress.fullName}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Order {confirmedOrder.orderNumber} placed
              </h2>
              <p className="text-sm text-muted-foreground">
                Payment status:{" "}
                <span className="font-medium text-foreground">
                  {confirmedOrder.paymentStatus}
                </span>
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="font-medium text-foreground">Shipping Address</p>
              <p className="mt-1 text-muted-foreground">
                {confirmedOrder.shippingAddress.line1}
                {confirmedOrder.shippingAddress.line2
                  ? `, ${confirmedOrder.shippingAddress.line2}`
                  : ""}
                <br />
                {confirmedOrder.shippingAddress.city},{" "}
                {confirmedOrder.shippingAddress.state}{" "}
                {confirmedOrder.shippingAddress.postalCode}
                <br />
                {confirmedOrder.shippingAddress.country}
              </p>
            </div>
            <div>
              <p className="font-medium text-foreground">Summary</p>
              <p className="mt-1 text-muted-foreground">
                {confirmedOrder.shippingMethodName}
              </p>
              <p className="mt-1 font-medium text-foreground">
                Total: <PriceDisplay price={confirmedOrder.total} size="sm" />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link href={ROUTES.accountOrderDetail(confirmedOrder.id)}>
                View Order Details
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={ROUTES.products}>Continue Shopping</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Active Step Column */}
          <div className="space-y-6 lg:col-span-8">
            {/* Step 1: Shipping Address */}
            {step === 1 ? (
              <div className="space-y-6 rounded-xl border bg-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-muted-foreground" />
                    <h2 className="text-lg font-semibold">
                      1. Shipping Address
                    </h2>
                  </div>
                  {savedAddresses.length > 0 && !showNewAddressForm ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowNewAddressForm(true)}
                    >
                      <Plus className="size-4" />
                      Add New Address
                    </Button>
                  ) : null}
                </div>

                {loadingAddresses ? (
                  <div className="h-32 animate-pulse rounded-lg bg-muted/60" />
                ) : null}

                {savedAddresses.length > 0 && !showNewAddressForm ? (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {savedAddresses.map((addr) => {
                        const selected = activeSavedAddress?.id === addr.id;
                        return (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => {
                              setSelectedAddressId(addr.id);
                              setCustomShippingAddress(null);
                            }}
                            className={cn(
                              "flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors",
                              selected
                                ? "border-foreground bg-secondary/50"
                                : "border-border hover:border-foreground/40"
                            )}
                          >
                            <div className="flex w-full items-center justify-between">
                              <span className="text-sm font-semibold">
                                {addr.label}
                              </span>
                              {addr.isDefault ? (
                                <Badge variant="secondary">Default</Badge>
                              ) : null}
                            </div>
                            <p className="text-sm">{addr.fullName}</p>
                            <p className="text-xs text-muted-foreground">
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ""}
                              <br />
                              {addr.city}, {addr.state} {addr.postalCode}
                              <br />
                              {addr.country} · {addr.phone}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="button"
                        disabled={!resolvedAddress}
                        onClick={() => setStep(2)}
                      >
                        Continue to Delivery
                      </Button>
                    </div>
                  </div>
                ) : (
                  <AddressForm
                    defaultValues={{ fullName: customerName, country: "IN" }}
                    submitLabel="Save & Continue to Delivery"
                    onCancel={
                      savedAddresses.length > 0
                        ? () => setShowNewAddressForm(false)
                        : undefined
                    }
                    onSubmit={handleNewAddressSubmit}
                  />
                )}
              </div>
            ) : null}

            {/* Step 2: Delivery Method */}
            {step === 2 ? (
              <div className="space-y-6 rounded-xl border bg-card p-6">
                <div className="flex items-center gap-2">
                  <Truck className="size-4 text-muted-foreground" />
                  <h2 className="text-lg font-semibold">2. Delivery Method</h2>
                </div>

                {loadingShipping ? (
                  <div className="h-28 animate-pulse rounded-lg bg-muted/60" />
                ) : (
                  <div className="space-y-3">
                    {shippingMethods.map((method) => {
                      const selected = activeShippingMethodId === method.id;
                      const discountedSubtotal = Math.max(0, subtotal - discount);
                      const isFree =
                        method.freeShippingThreshold !== null &&
                        discountedSubtotal >= method.freeShippingThreshold;

                      return (
                        <button
                          key={method.id}
                          type="button"
                          disabled={updatingShipping}
                          onClick={() => void handleSelectShipping(method.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors disabled:opacity-60",
                            selected
                              ? "border-foreground bg-secondary/50"
                              : "border-border hover:border-foreground/40"
                          )}
                        >
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold text-foreground">
                              {method.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {method.description} · {method.estimatedDaysMin}–
                              {method.estimatedDaysMax} business days
                              {method.carrier ? ` (${method.carrier})` : ""}
                            </p>
                          </div>
                          <div className="text-sm font-semibold">
                            {isFree ? (
                              <span className="text-success">Free</span>
                            ) : (
                              <PriceDisplay price={method.price} size="sm" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                  >
                    Back to Shipping
                  </Button>
                  <Button
                    type="button"
                    disabled={!activeShippingMethodId || updatingShipping}
                    onClick={() => setStep(3)}
                  >
                    Continue to Payment
                  </Button>
                </div>
              </div>
            ) : null}

            {/* Step 3: Payment */}
            {step === 3 ? (
              <div className="space-y-6 rounded-xl border bg-card p-6">
                <div className="flex items-center gap-2">
                  <CreditCard className="size-4 text-muted-foreground" />
                  <h2 className="text-lg font-semibold">3. Payment Method</h2>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-warm/45 bg-warm/10 p-4">
                  <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warm" />
                  <div className="space-y-1.5 text-sm">
                    <p className="font-semibold text-foreground">
                      Razorpay Payment Integration Pending Credentials
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Submitting this order creates a real persistent order in{" "}
                      <strong className="text-foreground">
                        AWS RDS PostgreSQL
                      </strong>{" "}
                      with atomic inventory reservation and{" "}
                      <strong className="text-foreground">PENDING</strong>{" "}
                      payment status until Razorpay keys are configured in{" "}
                      <code className="font-mono">e-commerce-backend/.env</code>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="payment-pending-ack"
                    checked={paymentConfirmed}
                    onCheckedChange={(checked) =>
                      setPaymentConfirmed(checked === true)
                    }
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="payment-pending-ack"
                    className="cursor-pointer text-xs leading-relaxed font-normal text-muted-foreground"
                  >
                    I understand no real card charge will occur while Razorpay
                    credentials are pending setup.
                  </Label>
                </div>

                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(2)}
                  >
                    Back to Delivery
                  </Button>
                  <Button
                    type="button"
                    disabled={!paymentConfirmed}
                    onClick={() => setStep(4)}
                  >
                    Review Order
                  </Button>
                </div>
              </div>
            ) : null}

            {/* Step 4: Review */}
            {step === 4 ? (
              <div className="space-y-6 rounded-xl border bg-card p-6">
                <h2 className="text-lg font-semibold">4. Review Order</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1 rounded-lg border p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        Shipping
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="underline"
                      >
                        Edit
                      </button>
                    </div>
                    {resolvedAddress ? (
                      <p className="text-muted-foreground">
                        {resolvedAddress.fullName}
                        <br />
                        {resolvedAddress.line1}
                        <br />
                        {resolvedAddress.city}, {resolvedAddress.state}{" "}
                        {resolvedAddress.postalCode}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1 rounded-lg border p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        Delivery
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-muted-foreground">
                      {cart?.selectedShippingMethod?.name ?? "Standard"}
                    </p>
                  </div>
                </div>

                <ul className="divide-y rounded-lg border">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded border bg-muted">
                          <Image
                            src={
                              item.imageUrl ??
                              "/images/products/ceramic-pour-over.jpg"
                            }
                            alt={item.productName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty {item.quantity}
                            {item.variantName ? ` · ${item.variantName}` : ""}
                          </p>
                        </div>
                      </div>
                      <PriceDisplay price={item.lineTotal} size="sm" />
                    </li>
                  ))}
                </ul>

                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(3)}
                  >
                    Back to Payment
                  </Button>
                  <Button
                    type="button"
                    disabled={placingOrder}
                    onClick={() => void handlePlaceOrder()}
                  >
                    {placingOrder ? (
                      <>
                        <Loader2
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                        Placing order...
                      </>
                    ) : (
                      "Place Order"
                    )}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-xl border border-border/80 bg-card p-6">
              <h2 className="text-lg font-semibold">Order Summary</h2>
              <CouponBox />
              <Separator />
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>
                    <PriceDisplay price={subtotal} size="sm" />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd>
                    {shippingCost === 0 ? (
                      <span className="text-success">Free</span>
                    ) : (
                      <PriceDisplay price={shippingCost} size="sm" />
                    )}
                  </dd>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-success">
                    <dt>Discount</dt>
                    <dd>
                      -
                      <PriceDisplay
                        price={discount}
                        size="sm"
                        className="inline-flex text-success"
                      />
                    </dd>
                  </div>
                ) : null}
              </dl>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total</span>
                <PriceDisplay price={total} size="lg" />
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

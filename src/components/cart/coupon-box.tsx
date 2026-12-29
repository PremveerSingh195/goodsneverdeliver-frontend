"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { toast } from "sonner";
import {
  useApplyCartCouponMutation,
  useGetCartQuery,
  useRemoveCartCouponMutation,
} from "@/services/api/cartApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/common/price-display";

/**
 * Server-authoritative coupon widget persisted directly to PostgreSQL `carts.couponId`.
 */
export function CouponBox() {
  const { data: cart } = useGetCartQuery();
  const [applyCoupon, { isLoading: applying }] = useApplyCartCouponMutation();
  const [removeCoupon, { isLoading: removing }] = useRemoveCartCouponMutation();

  const [codeInput, setCodeInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const coupon = cart?.appliedCoupon ?? null;

  async function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setErrorMessage("Enter a promotional code.");
      return;
    }

    setErrorMessage(null);
    try {
      await applyCoupon({ code: trimmed }).unwrap();
      setCodeInput("");
      toast.success(`Coupon ${trimmed.toUpperCase()} applied.`);
    } catch (err) {
      const apiError = err as { data?: { error?: string } };
      setErrorMessage(
        apiError.data?.error ?? "Unable to validate coupon code."
      );
    }
  }

  async function handleRemove() {
    try {
      await removeCoupon().unwrap();
      toast.info("Coupon removed.");
    } catch {
      toast.error("Unable to remove coupon.");
    }
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-success/35 bg-success/10 px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <Tag className="size-3.5 text-success" aria-hidden="true" />
          <Badge variant="secondary" className="font-mono text-[11px]">
            {coupon.code}
          </Badge>
          <span className="text-muted-foreground">
            -<PriceDisplay price={coupon.discountAmount} size="sm" className="inline-flex text-xs" />
          </span>
        </div>
        <button
          type="button"
          disabled={removing}
          onClick={() => void handleRemove()}
          className="rounded p-1 text-muted-foreground hover:text-foreground disabled:opacity-50"
          aria-label="Remove coupon"
        >
          <X className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleApply} className="space-y-1.5" noValidate>
      <div className="flex gap-2">
        <Input
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          placeholder="Promo code (e.g. WELCOME10)"
          aria-label="Promotional coupon code"
          aria-invalid={Boolean(errorMessage)}
        />
        <Button type="submit" variant="outline" disabled={applying}>
          {applying ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            "Apply"
          )}
        </Button>
      </div>
      {errorMessage ? (
        <p role="alert" className="text-xs text-destructive">
          {errorMessage}
        </p>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Try <code className="font-mono text-foreground">WELCOME10</code> or{" "}
          <code className="font-mono text-foreground">FLAT500</code>.
        </p>
      )}
    </form>
  );
}

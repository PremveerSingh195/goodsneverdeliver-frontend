"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;
  min?: number;
  max: number;
  onChange: (nextValue: number) => void;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Accessible stepper control for cart items and product detail quantities.
 */
export function QuantitySelector({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
  size = "md",
  className,
}: QuantitySelectorProps) {
  const isCompact = size === "sm";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-input bg-background",
        className
      )}
      role="group"
      aria-label="Quantity selector"
    >
      <Button
        type="button"
        variant="ghost"
        size={isCompact ? "icon-xs" : "icon-sm"}
        className="rounded-r-none border-r border-border/60"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" />
      </Button>
      <span
        className={cn(
          "select-none text-center font-medium tabular-nums",
          isCompact ? "min-w-7 px-1 text-xs" : "min-w-9 px-2 text-sm"
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size={isCompact ? "icon-xs" : "icon-sm"}
        className="rounded-l-none border-l border-border/60"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}

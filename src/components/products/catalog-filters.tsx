"use client";

import { Star } from "lucide-react";
import type { Category } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export interface CatalogFilterValues {
  category?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly: boolean;
}

interface CatalogFiltersProps {
  categories: Category[];
  values: CatalogFilterValues;
  onChange: (patch: Partial<CatalogFilterValues>) => void;
  onReset: () => void;
}

const PRICE_PRESETS = [
  { label: "Under ₹6,000", min: undefined, max: 6000 },
  { label: "₹6,000 – ₹10,000", min: 6000, max: 10000 },
  { label: "₹10,000+", min: 10000, max: undefined },
] as const;

const RATING_OPTIONS = [
  { label: "4.5 & up", value: 4.5 },
  { label: "4.0 & up", value: 4.0 },
  { label: "3.0 & up", value: 3.0 },
] as const;

/**
 * Reusable filter panel for category, INR price range, minimum rating, and availability.
 */
export function CatalogFilters({
  categories,
  values,
  onChange,
  onReset,
}: CatalogFiltersProps) {
  const hasFilters = Boolean(
    values.category ||
      values.collection ||
      values.minPrice !== undefined ||
      values.maxPrice !== undefined ||
      values.minRating !== undefined ||
      values.inStockOnly
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
          Filters
        </h2>
        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onReset}
            className="text-muted-foreground hover:text-foreground"
          >
            Reset all
          </Button>
        ) : null}
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Department
        </p>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onChange({ category: undefined })}
            className={cn(
              "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors",
              !values.category
                ? "bg-secondary font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <span>All Departments</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onChange({
                  category: values.category === cat.slug ? undefined : cat.slug,
                })
              }
              className={cn(
                "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors",
                values.category === cat.slug
                  ? "bg-secondary font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              <span>{cat.name}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {cat.productCount}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range Filter */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Price Range (INR)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label
              htmlFor="filter-min-price"
              className="text-xs text-muted-foreground"
            >
              Min
            </Label>
            <Input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder="0"
              value={values.minPrice ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  minPrice: raw === "" ? undefined : Math.max(0, Number(raw)),
                });
              }}
            />
          </div>
          <div className="space-y-1">
            <Label
              htmlFor="filter-max-price"
              className="text-xs text-muted-foreground"
            >
              Max
            </Label>
            <Input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder="20000"
              value={values.maxPrice ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  maxPrice: raw === "" ? undefined : Math.max(0, Number(raw)),
                });
              }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active =
              values.minPrice === preset.min && values.maxPrice === preset.max;
            return (
              <Button
                key={preset.label}
                type="button"
                size="xs"
                variant={active ? "default" : "outline"}
                onClick={() =>
                  onChange(
                    active
                      ? { minPrice: undefined, maxPrice: undefined }
                      : { minPrice: preset.min, maxPrice: preset.max }
                  )
                }
              >
                {preset.label}
              </Button>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* Rating Filter */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Minimum Rating
        </p>
        <div className="flex flex-col gap-1">
          {RATING_OPTIONS.map((opt) => {
            const active = values.minRating === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onChange({
                    minRating: active ? undefined : opt.value,
                  })
                }
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors",
                  active
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <Star
                  className="size-3.5 fill-warm text-warm"
                  aria-hidden="true"
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* Availability Filter */}
      <div className="flex items-center gap-2.5">
        <Checkbox
          id="filter-in-stock"
          checked={values.inStockOnly}
          onCheckedChange={(checked) =>
            onChange({ inStockOnly: checked === true })
          }
        />
        <Label
          htmlFor="filter-in-stock"
          className="cursor-pointer text-sm font-normal"
        >
          In stock only
        </Label>
      </div>
    </div>
  );
}

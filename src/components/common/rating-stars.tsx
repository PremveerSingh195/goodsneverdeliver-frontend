import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Accessible star rating readout with optional review count.
 */
export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
  className,
}: RatingStarsProps) {
  const rounded = Math.round(rating * 2) / 2;
  const iconSize = size === "sm" ? "size-3.5" : "size-4";

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      role="img"
      aria-label={`Rated ${rating.toFixed(1)} out of 5 stars${
        typeof reviewCount === "number" ? ` from ${reviewCount} reviews` : ""
      }`}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, index) => {
          const filled = index + 1 <= Math.floor(rounded);
          const half = !filled && index + 0.5 === rounded;

          return (
            <Star
              key={index}
              className={cn(
                iconSize,
                filled || half
                  ? "fill-warm text-warm"
                  : "fill-muted text-muted-foreground/30"
              )}
              aria-hidden="true"
            />
          );
        })}
      </div>
      <span className="text-xs font-medium tabular-nums text-foreground">
        {rating.toFixed(1)}
      </span>
      {typeof reviewCount === "number" ? (
        <span className="text-xs tabular-nums text-muted-foreground">
          ({reviewCount})
        </span>
      ) : null}
    </div>
  );
}

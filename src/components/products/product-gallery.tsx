"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  productName: string;
  images: string[];
}

/**
 * Interactive studio image gallery with thumbnail navigation.
 */
export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const safeImages =
    images.length > 0 ? images : ["/images/products/ceramic-pour-over.jpg"];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentImage = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border/70 bg-muted/50">
        <Image
          src={currentImage}
          alt={`${productName} — studio view ${selectedIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {safeImages.length > 1 ? (
        <div
          className="grid grid-cols-4 gap-3"
          role="group"
          aria-label="Product gallery thumbnails"
        >
          {safeImages.map((src, index) => {
            const active = index === selectedIndex;
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${safeImages.length}`}
                aria-pressed={active}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-lg border bg-muted/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-foreground ring-1 ring-foreground"
                    : "border-border/70 opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={src}
                  alt={`${productName} thumbnail ${index + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

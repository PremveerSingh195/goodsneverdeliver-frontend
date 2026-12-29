import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import { mapBackendWishlistItem } from "@/lib/backend-mappers";
import type { WishlistItem } from "@/types";

const addWishlistSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = addWishlistSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product identifier." },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi("/api/v1/wishlist/items", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: WishlistItem[];
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to save item to wishlist."
          ),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(payload.data.map(mapBackendWishlistItem), {
      status: 201,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the wishlist service." },
      { status: 502 }
    );
  }
}

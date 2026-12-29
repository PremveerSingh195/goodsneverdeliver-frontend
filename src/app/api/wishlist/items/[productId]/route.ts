import { NextResponse } from "next/server";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import { mapBackendWishlistItem } from "@/lib/backend-mappers";
import type { WishlistItem } from "@/types";

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/wishlist/items/[productId]">
) {
  const { productId } = await context.params;

  try {
    const response = await fetchBackendApi(
      `/api/v1/wishlist/items/${encodeURIComponent(productId)}`,
      { method: "DELETE" }
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: WishlistItem[];
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to remove wishlist item."
          ),
        },
        { status: response.status }
      );
    }

    return NextResponse.json(
      (payload?.data ?? []).map(mapBackendWishlistItem)
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the wishlist service." },
      { status: 502 }
    );
  }
}
